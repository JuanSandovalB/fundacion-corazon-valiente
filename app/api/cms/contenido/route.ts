import { cloudAllowed, sameOrigin } from '@/lib/cmsCloudDev';
import { verificarAdministrador } from '@/lib/auth';
import { contentEnabled, readPortadaText, writePortadaText } from '@/lib/cmsPortadaTextStore';
import { validatePortadaText } from '@/lib/cmsPortadaText';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const reply = (data: object,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
function local(r:Request) { return cloudAllowed(r) || (process.env.NODE_ENV === 'development' && process.env.CMS_MEDIA_MODE === 'local' && contentEnabled() && ['localhost','127.0.0.1','[::1]'].includes(new URL(r.url).hostname)); }
export async function GET(r:Request) {
  if (!local(r)) return reply({error:'CMS no disponible en este entorno.'},403);
  if (!(await verificarAdministrador())) return reply({error:'No autorizado.'},401);
  try { return reply({content:await readPortadaText()}); } catch { return reply({error:'No se pudo leer el contenido.'},500); }
}
export async function PUT(r:Request) {
  if (!local(r) || !sameOrigin(r)) return reply({error:'Origen no permitido.'},403);
  if (!(await verificarAdministrador())) return reply({error:'No autorizado.'},401);
  try {
    const raw=await r.text(); if(raw.length>8192) return reply({error:'Solicitud demasiado grande.'},413);
    let data:unknown; try {data=JSON.parse(raw);} catch {return reply({error:'Solicitud inválida.'},400);}
    const value=validatePortadaText(data); if (!value) return reply({error:'Revisa los campos y sus límites.'},400);
    await writePortadaText(value); return reply({content:value});
  } catch {return reply({error:'No se pudo guardar el contenido.'},500);}
}
