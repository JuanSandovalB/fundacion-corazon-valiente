import { cloudAllowed, cloudSelectionInfo, cloudSaveSelection, sameOrigin } from '@/lib/cmsCloudDev';
import { verificarAdministrador } from '@/lib/auth';
import { allowed, json, selectionInfo, saveSelection } from './store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(r:Request) {
  if (!allowed(r) && !cloudAllowed(r)) return json({error:'Solo disponible en desarrollo local.'},403);
  if (!(await verificarAdministrador())) return json({error:'No autorizado.'},401);
  try { return json({items:await (cloudAllowed(r) ? cloudSelectionInfo() : selectionInfo())}); } catch { return json({error:'No se pudo leer la portada.'},500); }
}
export async function PUT(r:Request) {
  if ((!allowed(r) && !cloudAllowed(r)) || !sameOrigin(r)) return json({error:'Origen no permitido.'},403);
  if (!(await verificarAdministrador())) return json({error:'No autorizado.'},401);
  try { const data = await r.json(); if (!(await (cloudAllowed(r) ? cloudSaveSelection(data.items ?? data.ids) : saveSelection(data.items ?? data.ids)))) return json({error:'Seleccion inválida (máximo 20 archivos).'},400); return json({items:await (cloudAllowed(r) ? cloudSelectionInfo() : selectionInfo())}); }
  catch { return json({error:'No se pudo guardar la portada.'},500); }
}
