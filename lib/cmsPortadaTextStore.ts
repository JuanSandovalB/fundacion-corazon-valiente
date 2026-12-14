import 'server-only';
import { cloudEnabled, cloudState, cloudWriteTexts } from './cmsCloudDev';
import { mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { defaultPortadaText, validatePortadaText, type PortadaText } from './cmsPortadaText';
const dir = join(homedir(), '.corazon-valiente', 'cms-media-dev');
const file = join(dir, 'portada-textos.json');
export function contentEnabled() { return cloudEnabled() || (process.env.NODE_ENV === 'development' && process.env.CMS_MEDIA_MODE === 'local'); }
export async function readPortadaText(): Promise<PortadaText> {
  if (!contentEnabled()) return defaultPortadaText;
  if (cloudEnabled()) return validatePortadaText((await cloudState()).texts) ?? defaultPortadaText;
  try { return validatePortadaText(JSON.parse(await readFile(file, 'utf8'))) ?? defaultPortadaText; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return defaultPortadaText; throw e; }
}
export async function writePortadaText(value: PortadaText) {
  if (!contentEnabled()) throw new Error('Solo desarrollo local');
  if (cloudEnabled()) return cloudWriteTexts(value);
  await mkdir(dir, {recursive:true});
  const temp = join(dir, randomUUID()+'.tmp');
  try { await writeFile(temp, JSON.stringify(value, null, 2), {encoding:'utf8',flag:'wx'}); await rename(temp,file); }
  finally { await unlink(temp).catch(()=>{}); }
}
