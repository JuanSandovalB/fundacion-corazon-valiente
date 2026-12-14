import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { verificarAdministrador } from '@/lib/auth';
import { localEnabled, localGet, localPost } from './localStorage';
import { allowed as localAllowed, deleteUnusedMedia } from '../portada/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const BUCKET = 'cms-multimedia';
const LIMIT = 50 * 1000 * 1000;
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' };
const reply = (data: object, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
function storage() {
  const url = process.env.CMS_MEDIA_URL;
  const key = process.env.CMS_MEDIA_SECRET_KEY;
  const publicKey = process.env.CMS_MEDIA_PUBLISHABLE_KEY;
  if (!url || !key || !publicKey || !process.env.NEXT_PUBLIC_SUPABASE_URL) throw new Error('Falta la configuración CMS de pruebas.');
  const origin = new URL(url).origin;
  if (origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin || origin === 'https://qbwzbaccagwpppiwtywo.supabase.co') throw new Error('Usa un Supabase de pruebas independiente, no el de producción.');
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(origin)) throw new Error('La URL CMS no es válida.');
  if (!publicKey.startsWith('sb_publishable_') || !key.startsWith('sb_secret_')) throw new Error('Revisa las claves CMS de pruebas.');
  return { bucket: createClient(origin, key, { auth: { persistSession: false, autoRefreshToken: false } }).storage.from(BUCKET), origin, publicKey };
}
async function authorized() { return Boolean(await verificarAdministrador()); }
function failure(error: unknown) {
  console.error('CMS multimedia:', error instanceof Error ? error.message : 'Error inesperado');
  return reply({ error: 'No se pudo acceder a la biblioteca. Verifica las variables CMS y el bucket privado de pruebas.' }, 503);
}
export async function GET(request: Request) {
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    if (localEnabled()) return await localGet(request);
    const { bucket } = storage();
    const raw = Number(new URL(request.url).searchParams.get('page') || '0');
    const page = Number.isSafeInteger(raw) && raw >= 0 ? Math.min(raw, 10000) : 0;
    const { data, error } = await bucket.list('archivos', { limit: 25, offset: page * 24, sortBy: { column: 'created_at', order: 'desc' } });
    if (error) throw error;
    const entries = (data || []).slice(0, 24).filter(x => x.id && x.name !== '.emptyFolderPlaceholder');
    const items = await Promise.all(entries.map(async x => {
      const { data: signed, error: signError } = await bucket.createSignedUrl('archivos/' + x.name, 900);
      if (signError) throw signError;
      return { name: x.name.replace(/^[a-f0-9-]{36}--/, ''), id: x.id, url: signed.signedUrl, type: String(x.metadata?.mimetype || ''), size: Number(x.metadata?.size || 0) };
    }));
    return reply({ items, more: (data || []).length > 24 });
  } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    if (request.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'Origen no permitido.' }, 403);
    if (localEnabled()) return await localPost(request);
    const { bucket, origin, publicKey } = storage();
    const input = await request.json();
    if (!input || typeof input.name !== 'string' || typeof input.type !== 'string' || !Object.hasOwn(TYPES, input.type) || !Number.isSafeInteger(input.size) || input.size <= 0 || input.size > LIMIT) return reply({ error: 'Formato o tamaño no permitido (máximo 50 MB).' }, 400);
    const stem = input.name.replace(/\.[^.]*$/, '').normalize('NFKD').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 70) || 'archivo';
    const path = 'archivos/' + randomUUID() + '--' + stem + '.' + TYPES[input.type];
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error) throw error;
    return reply({ path, token: data.token, origin, publicKey });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request) {
  if (!localAllowed(request) || request.headers.get('sec-fetch-site') === 'cross-site' || request.headers.get('origin') !== new URL(request.url).origin) {
    return reply({ error: 'El borrado solo está habilitado en desarrollo local.' }, 403);
  }
  try {
    if (!(await authorized())) return reply({ error: 'No autorizado.' }, 401);
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return reply({ error: 'Archivo no válido.' }, 400);
    const result = await deleteUnusedMedia(id);
    if (result === 'in-use') return reply({ error: 'Este archivo está en la portada. Retíralo y guarda la portada antes de eliminarlo.' }, 409);
    if (result === 'missing') return reply({ error: 'Archivo no encontrado.' }, 404);
    return reply({ success: true });
  } catch {
    return reply({ error: 'No se pudo eliminar el archivo. Intenta nuevamente.' }, 500);
  }
}
