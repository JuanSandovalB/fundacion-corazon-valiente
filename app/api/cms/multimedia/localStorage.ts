import { mkdir, readdir, stat, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const DIR = join(homedir(), '.corazon-valiente', 'cms-media-dev');
const MAX = 50_000_000;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };
const NAME = /^[a-f0-9-]{36}--[a-zA-Z0-9_-]{1,70}\.(jpg|png|webp|mp4|webm)$/;
const reply = (data: object, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export function localEnabled() { return process.env.NODE_ENV === 'development' && process.env.CMS_MEDIA_MODE === 'local'; }
function allowed(request: Request) { return localEnabled() && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname); }
function mime(name: string) { return TYPES[name.split('.').pop() || '']; }
function validSignature(bytes: Buffer, type: string) {
  if (type === 'image/jpeg') return bytes.subarray(0,3).equals(Buffer.from([255,216,255]));
  if (type === 'image/png') return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (type === 'image/webp') return bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  if (type === 'video/mp4') return bytes.toString('ascii',4,8) === 'ftyp';
  if (type === 'video/webm') return bytes.subarray(0,4).equals(Buffer.from([26,69,223,163]));
  return false;
}
export async function localGet(request: Request) {
  if (!allowed(request)) return reply({error:'Almacenamiento local disponible solo en localhost.'},403);
  await mkdir(DIR,{recursive:true});
  const params = new URL(request.url).searchParams;
  const file = params.get('file');
  if (file !== null) {
    if (!NAME.test(file)) return reply({error:'Archivo no encontrado.'},404);
    let bytes: Buffer;
    try { bytes = await readFile(join(DIR,file)); } catch { return reply({error:'Archivo no encontrado.'},404); }
    const headers = { 'Content-Type': mime(file), 'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', 'Accept-Ranges':'bytes' };
    const range = request.headers.get('range');
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m || (!m[1] && !m[2])) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${bytes.length}`}});
      const start = m[1] ? Number(m[1]) : Math.max(0,bytes.length-Number(m[2]));
      const end = m[1] && m[2] ? Math.min(Number(m[2]),bytes.length-1) : bytes.length-1;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start<0 || start>end || start>=bytes.length) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${bytes.length}`}});
      return new Response(new Uint8Array(bytes.subarray(start,end+1)),{status:206,headers:{...headers,'Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':String(end-start+1)}});
    }
    return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Length':String(bytes.length)}});
  }
  const raw=Number(params.get('page') || '0');
  const page=Number.isSafeInteger(raw)&&raw>=0?Math.min(raw,10000):0;
  const files=(await readdir(DIR,{withFileTypes:true})).filter(x=>x.isFile()&&NAME.test(x.name));
  const entries=await Promise.all(files.map(async x=>({name:x.name,info:await stat(join(DIR,x.name))})));
  entries.sort((a,b)=>b.info.mtimeMs-a.info.mtimeMs || a.name.localeCompare(b.name));
  return reply({items:entries.slice(page*24,page*24+24).map(x=>({id:x.name,name:x.name.slice(38),url:'/api/cms/multimedia?file='+encodeURIComponent(x.name),type:mime(x.name),size:x.info.size})),more:entries.length>(page+1)*24});
}
export async function localPost(request: Request) {
  if (!allowed(request)) return reply({error:'Almacenamiento local disponible solo en localhost.'},403);
  const contentType=request.headers.get('content-type')||'';
  if (contentType.startsWith('application/json')) return reply({local:true});
  if (!contentType.startsWith('multipart/form-data')) return reply({error:'Formato de solicitud no permitido.'},400);
  const length=Number(request.headers.get('content-length'));
  if (length>MAX+65536) return reply({error:'Archivo demasiado grande.'},413);
  const form=await request.formData();
  const file=form.get('file');
  if (!(file instanceof File)||file.size<=0||file.size>MAX) return reply({error:'Archivo no válido o superior a 50 MB.'},400);
  const ext=Object.keys(TYPES).find(x=>TYPES[x]===file.type);
  if (!ext) return reply({error:'Formato no permitido.'},400);
  const data=Buffer.from(await file.arrayBuffer());
  if (!validSignature(data,file.type)) return reply({error:'El contenido no coincide con el formato.'},400);
  const stem=file.name.replace(/\.[^.]*$/,'').normalize('NFKD').replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,70)||'archivo';
  await mkdir(DIR,{recursive:true});
  await writeFile(join(DIR,randomUUID()+'--'+stem+'.'+ext),data,{flag:'wx'});
  return reply({success:true},201);
}
