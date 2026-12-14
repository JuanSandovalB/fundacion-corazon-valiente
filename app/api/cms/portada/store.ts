import 'server-only';
import { mkdir, readFile, writeFile, rename, lstat, unlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { localEnabled } from '../multimedia/localStorage';
const dir = join(homedir(), '.corazon-valiente', 'cms-media-dev');
const manifest = join(dir, 'portada.json');
const valid = /^[a-f0-9-]{36}--[a-zA-Z0-9_-]{1,70}\.(jpg|png|webp|mp4|webm)$/;
export const allowed = (r: Request) => localEnabled() && ['localhost','127.0.0.1','[::1]'].includes(new URL(r.url).hostname);
export const json = (value: object, status = 200) => Response.json(value, {status, headers:{'Cache-Control':'no-store'}});
type Fit = 'cover' | 'contain';
type Entry = {id:string;fit:Fit};
function entry(value:unknown):Entry|null {
  if (typeof value === 'string' && valid.test(value)) return {id:value,fit:'cover'};
  if (!value || typeof value !== 'object') return null;
  const v=value as Record<string,unknown>;
  if(typeof v.id !== 'string' || !valid.test(v.id) || (v.fit !== 'cover' && v.fit !== 'contain')) return null;
  return {id:v.id,fit:v.fit};
}
async function readEntries():Promise<Entry[]> {
  try { const data:unknown=JSON.parse(await readFile(manifest,'utf8')); return Array.isArray(data) ? data.map(entry).filter((v):v is Entry=>v!==null).slice(0,20) : []; }
  catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}
}
export async function readSelection():Promise<string[]> {return (await readEntries()).map(x=>x.id);}
export async function info(id: string) {
  if (!valid.test(id)) return null;
  try { const s = await lstat(join(dir,id)); if (!s.isFile()) return null; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; }
  const ext = id.split('.').pop();
  return {id, name:id.slice(38), type:ext === 'mp4' || ext === 'webm' ? 'video' : 'image'};
}
export async function selectionInfo(){
  const rows=await Promise.all((await readEntries()).map(async e=>{const item=await info(e.id);return item?{...item,fit:e.fit}:null;}));
  return rows.filter(x=>x!==null);
}
export async function saveSelection(input:unknown){
  if(!Array.isArray(input)||input.length>20)return false;
  const entries=input.map(entry).filter((v):v is Entry=>v!==null);
  if(entries.length!==input.length||new Set(entries.map(x=>x.id)).size!==entries.length)return false;
  if((await Promise.all(entries.map(x=>info(x.id)))).some(x=>!x))return false;
  await mkdir(dir,{recursive:true});
  const tmp=join(dir,randomUUID()+'.tmp');
  try{await writeFile(tmp,JSON.stringify(entries),{flag:'wx'});await rename(tmp,manifest);}
  finally{await unlink(tmp).catch(()=>{});}
  return true;
}

// Delete only a valid local file that is not referenced by the saved cover.
export async function deleteUnusedMedia(id: string): Promise<'deleted' | 'in-use' | 'missing'> {
  if (!localEnabled() || !valid.test(id)) return 'missing';
  if ((await readSelection()).includes(id)) return 'in-use';
  try {
    const target = join(dir, id);
    if (!(await lstat(target)).isFile()) return 'missing';
    await unlink(target);
    return 'deleted';
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return 'missing';
    throw e;
  }
}
