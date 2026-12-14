import { NextResponse } from 'next/server';
import { cloudAllowed, cloudClient, cloudDelete, CMS_BUCKET, validMediaId, sameOrigin } from '@/lib/cmsCloudDev';
import { randomUUID } from 'node:crypto';
import { verificarAdministrador } from '@/lib/auth';
import { localEnabled, localGet, localPost } from './localStorage';
import { allowed as localAllowed, deleteUnusedMedia } from '../portada/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const LIMIT = 50 * 1000 * 1000;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' };
const reply = (data: object, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
async function authorized() { return Boolean(await verificarAdministrador()); }
function failure(error: unknown) {
  console.error('CMS multimedia: fallo en operación', error instanceof Error ? error.name : 'Error');
  return reply({ error: 'No se pudo acceder a la biblioteca. Verifica las variables CMS y el bucket privado del entorno.' }, 503);
}
export async function GET(request: Request) {
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    if (localEnabled()) return await localGet(request);
    if (!cloudAllowed(request)) return reply({error:'CMS no disponible en este entorno.'},403);
    const { bucket } = cloudClient();
    const raw = Number(new URL(request.url).searchParams.get('page') || '0');
    const page = Number.isSafeInteger(raw) && raw >= 0 ? Math.min(raw, 10000) : 0;
    const { data, error } = await bucket.list('archivos', { limit: 25, offset: page * 24, sortBy: { column: 'created_at', order: 'desc' } });
    if (error) throw error;
    const entries = (data || []).slice(0, 24).filter(x => x.id && validMediaId(x.name));
    const items = await Promise.all(entries.map(async x => {
      const { data: signed, error: signError } = await bucket.createSignedUrl('archivos/' + x.name, 900);
      if (signError) throw signError;
      return { name: x.name.replace(/^[a-f0-9-]{36}--/, ''), id: x.name, url: signed.signedUrl, type: String(x.metadata?.mimetype || ''), size: Number(x.metadata?.size || 0) };
    }));
    return reply({ items, more: (data || []).length > 24 });
  } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    if (request.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'Origen no permitido.' }, 403);
    if (localEnabled()) return await localPost(request);
    if (!cloudAllowed(request) || !sameOrigin(request)) return reply({error:'Origen o modo no permitido.'},403);
    const { bucket, origin, publicKey } = cloudClient();
    const input = await request.json();
    if (!input || typeof input.name !== 'string' || typeof input.type !== 'string' || !Object.hasOwn(TYPES, input.type) || !Number.isSafeInteger(input.size) || input.size <= 0 || input.size > LIMIT) return reply({ error: 'Formato o tamaño no permitido (máximo 50 MB).' }, 400);
    const stem = input.name.replace(/\.[^.]*$/, '').normalize('NFKD').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 70) || 'archivo';
    const path = 'archivos/' + randomUUID() + '--' + stem + '.' + TYPES[input.type];
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error) throw error;
    return reply({ path, token: data.token, origin, publicKey, bucket: CMS_BUCKET });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request) {
  if ((!localAllowed(request) && !cloudAllowed(request)) || !sameOrigin(request)) {
    return reply({ error: 'El borrado no está habilitado en este entorno.' }, 403);
  }
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return reply({ error: 'Archivo no válido.' }, 400);
    const result = cloudAllowed(request) ? await cloudDelete(id) : await deleteUnusedMedia(id);
    if (result === 'in-use') return reply({ error: 'Este archivo está en la portada. Retíralo y guarda la portada antes de eliminarlo.' }, 409);
    if (result === 'missing') return reply({ error: 'Archivo no encontrado.' }, 404);
    return reply({ success: true });
  } catch {
    return reply({ error: 'No se pudo eliminar el archivo. Intenta nuevamente.' }, 500);
  }
}
