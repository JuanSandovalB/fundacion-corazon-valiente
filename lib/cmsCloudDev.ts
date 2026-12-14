import 'server-only';
import { createClient } from '@supabase/supabase-js';
// Vercel sets VERCEL_ENV to production or preview. No client-supplied environment selection.
const production = process.env.VERCEL_ENV === 'production' && process.env.VERCEL === '1';
export const CMS_BUCKET = production ? 'cms-multimedia' : 'cms-multimedia-dev';
const TABLE = production ? 'cv_cms_state' : 'cv_cms_dev_state';
const SAVE_COVER = production ? 'cv_cms_save_cover' : 'cv_cms_dev_save_cover';
const RESERVE_DELETE = production ? 'cv_cms_reserve_delete' : 'cv_cms_dev_reserve_delete';
const ID = /^[a-f0-9-]{36}--[a-zA-Z0-9_-]{1,70}\.(jpg|png|webp|mp4|webm)$/;
export const validMediaId = (id: string) => ID.test(id);
export function cloudEnabled() {
  if (process.env.CMS_MEDIA_MODE !== 'cloud') return false;
  if (process.env.VERCEL === '1') return ['preview','production'].includes(process.env.VERCEL_ENV || '');
  return process.env.NODE_ENV === 'development';
}
export function cloudAllowed(r: Request) {
  if (!cloudEnabled()) return false;
  const url = new URL(r.url);
  if (process.env.VERCEL !== '1') return ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  const hosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL];
  if (production) hosts.push(process.env.VERCEL_PROJECT_PRODUCTION_URL, 'fundacioncorazonvaliente.com', 'www.fundacioncorazonvaliente.com');
  return url.protocol === 'https:' && hosts.some(h => Boolean(h) && h === url.host);
}
export function sameOrigin(r: Request) { return r.headers.get('origin') === new URL(r.url).origin && r.headers.get('sec-fetch-site') !== 'cross-site'; }
export function cloudClient() {
  if (!cloudEnabled()) throw new Error('CMS cloud deshabilitado');
  const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').origin;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(origin) || !key.startsWith('sb_secret_') || !publicKey.startsWith('sb_publishable_')) throw new Error('Configuración CMS inválida');
  const client = createClient(origin,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  return {client,bucket:client.storage.from(CMS_BUCKET),origin,publicKey};
}
type Entry = {id:string;fit:'cover'|'contain'};
export async function cloudState() {
  const {client} = cloudClient();
  const {data,error} = await client.from(TABLE).select('cover,texts').eq('id',1).single();
  if (error || !data) throw new Error('No se pudo leer la configuración CMS');
  return data;
}
export async function cloudSelection(): Promise<Entry[]> {
  const {cover} = await cloudState();
  if (!Array.isArray(cover)) throw new Error('Portada inválida');
  return cover.filter((x: Entry) => x && typeof x.id==='string' && validMediaId(x.id) && (x.fit==='cover'||x.fit==='contain')).slice(0,20);
}
export async function cloudSelectionInfo() {
  return (await cloudSelection()).map(x=>({...x,name:x.id.slice(38),type:/\.(mp4|webm)$/.test(x.id)?'video':'image'}));
}
export async function cloudSaveSelection(input:unknown) {
  if (!Array.isArray(input) || input.length>20) return false;
  const entries:Entry[]=[];
  for (const x of input) {
    if (!x || typeof x.id!=='string' || !validMediaId(x.id) || (x.fit!=='cover'&&x.fit!=='contain')) return false;
    entries.push({id:x.id,fit:x.fit});
  }
  if(new Set(entries.map(x=>x.id)).size!==entries.length)return false;
  const {client}=cloudClient();
  const {data,error}=await client.rpc(SAVE_COVER,{p_items:entries});
  if(error)throw new Error('No se pudo guardar la selección');
  return data===true;
}
export async function cloudDelete(id:string) {
  if(!validMediaId(id))return 'missing';
  const {client,bucket}=cloudClient();
  const {data,error}=await client.rpc(RESERVE_DELETE,{p_id:id});
  if(error)throw new Error('No se pudo reservar el borrado');
  if(data!=='reserved')return data==='in-use'?'in-use':'missing';
  const {error:removeError}=await bucket.remove(['archivos/'+id]);
  if(removeError)throw new Error('No se pudo eliminar el archivo de Storage; reintenta');
  return 'deleted';
}
export async function cloudWriteTexts(value:{title:string;highlight:string;description:string}) {
  const {client}=cloudClient();
  const {error}=await client.from(TABLE).update({texts:value}).eq('id',1).select('id').single();
  if(error)throw new Error('No se pudieron guardar los textos');
}
