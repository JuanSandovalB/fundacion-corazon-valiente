import { cloudAllowed, cloudClient, cloudSelection, cloudSelectionInfo, validMediaId } from '@/lib/cmsCloudDev';
import { allowed, info, json, readSelection, selectionInfo } from '../cms/portada/store';
import { localGet } from '../cms/multimedia/localStorage';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(r:Request) {
  if (!allowed(r) && !cloudAllowed(r)) return json({items:[]},404);
  try {
    const url = new URL(r.url); const id = url.searchParams.get('file');
    if (cloudAllowed(r)) {
      if (id === null) return json({items:(await cloudSelectionInfo()).map(x=>({...x,url:'/api/portada-local?file='+encodeURIComponent(x.id)}))});
      if (!validMediaId(id) || !(await cloudSelection()).some(x=>x.id===id)) return json({error:'No encontrado.'},404);
      const {bucket}=cloudClient();
      const {data,error}=await bucket.createSignedUrl('archivos/'+id,900);
      if(error||!data?.signedUrl)return json({error:'No encontrado.'},404);
      return new Response(null,{status:307,headers:{Location:data.signedUrl,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
    }
    if (id === null) return json({items:(await selectionInfo()).map(x=>({...x,url:'/api/portada-local?file='+encodeURIComponent(x.id)}))});
    if (!(await readSelection()).includes(id) || !(await info(id))) return json({error:'No encontrado.'},404);
    return await localGet(r);
  } catch { return json({error:'No se pudo leer el archivo.'},500); }
}
