'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { FaImages, FaCloudUploadAlt, FaVideo, FaTrashAlt } from 'react-icons/fa';
import './multimedia.css';
import './delete-media.css';
import PortadaEditor from './PortadaEditor';

type Media = { id: string; name: string; url: string; type: string; size: number };
export default function Multimedia() {
  const [items, setItems] = useState<Media[]>([]);
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/cms/multimedia?page=' + page, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error de conexión.');
      setItems(data.items); setMore(data.more);
    } catch (e) { setError(e instanceof Error ? e.message : 'No fue posible cargar.'); setItems([]); setMore(false); }
    finally { setLoading(false); }
  }, [page]);
  useEffect(() => { void load(); }, [load]);
  async function upload() {
    if (!files.length || busy || deleting) return;
    setBusy(true); setNotice(''); setError('');
    let successes = 0; const failed: string[] = [];
    for (const [index, file] of files.entries()) {
      setNotice('Subiendo ' + (index + 1) + ' de ' + files.length + '…');
      try {
        const res = await fetch('/api/cms/multimedia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: file.name, type: file.type, size: file.size }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Carga no autorizada.');
        if (data.local === true) {
          const form = new FormData(); form.append('file',file);
          const saved = await fetch('/api/cms/multimedia',{method:'POST',body:form});
          if (!saved.ok) throw new Error('No fue posible guardar el archivo local.');
        } else {
          const client = createClient(data.origin, data.publicKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
          const { error: uploadError } = await client.storage.from('cms-multimedia').uploadToSignedUrl(data.path, data.token, file, { contentType: file.type });
          if (uploadError) throw uploadError;
        }
        successes++;
      } catch { failed.push(file.name); }
    }
    setFiles([]); setBusy(false);
    if (page === 0) await load(); else setPage(0);
    setNotice(successes + ' archivo(s) cargado(s).' + (failed.length ? ' No se pudieron cargar: ' + failed.join(', ') : ''));
  }
  async function removeMedia(item: Media) {
    if (busy || deleting) return;
    if (!window.confirm('¿Eliminar definitivamente "' + item.name + '" de la biblioteca local? Esta acción no se puede deshacer.')) return;
    setDeleting(item.id); setError(''); setNotice('');
    try {
      const res = await fetch('/api/cms/multimedia?id=' + encodeURIComponent(item.id), { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No fue posible eliminar el archivo.');
      setDeletedIds(prev => [...prev, item.id]);
      setItems(prev => prev.filter(x => x.id !== item.id));
      if (items.length === 1 && page > 0) setPage(p => Math.max(0, p - 1)); else await load();
      setNotice('Archivo eliminado de la biblioteca.');
    } catch (e) { setError(e instanceof Error ? e.message : 'No fue posible eliminar.'); }
    finally { setDeleting(null); }
  }
  const visible = items.filter(x => filter === 'all' || x.type.startsWith(filter));
  return <section className="cms-media">
    <div className="cms-media-heading"><div><p className="cms-label">GESTIÓN DE CONTENIDOS · PRUEBAS</p><h1>Biblioteca multimedia</h1><p>Organiza las fotos y videos que darán vida a tu fundación.</p></div><FaImages aria-hidden="true" /></div>
    <p className="cms-note">Biblioteca privada de pruebas. Solo los archivos seleccionados expresamente se muestran en la portada local. Sube solo material autorizado.</p>
    <div className="cms-upload"><FaCloudUploadAlt aria-hidden="true" /><h2>Añadir fotografías y videos</h2><p>JPG, PNG, WEBP, MP4 y WEBM · hasta 50 MB por archivo</p><label className="cms-file-label">Seleccionar archivos<input type="file" multiple disabled={busy || !!deleting} accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={e => { setFiles(Array.from(e.target.files || [])); e.target.value = ''; }} /></label>{files.length > 0 && <p>{files.length} archivo(s) seleccionado(s)</p>}<button type="button" disabled={busy || !!deleting || !files.length || loading} onClick={() => void upload()}>{busy ? 'Cargando…' : 'Subir archivos'}</button></div>
    {error && <p role="alert" className="cms-error">{error}</p>}{notice && <p role="status" className="cms-note">{notice}</p>}
    <div className="cms-toolbar"><h2>Archivos de la biblioteca</h2><label>Filtrar esta página <select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Todos</option><option value="image/">Fotos</option><option value="video/">Videos</option></select></label><button type="button" onClick={() => void load()} disabled={loading || busy || !!deleting}>Actualizar</button></div>
    {loading ? <p>Cargando biblioteca…</p> : !visible.length ? <p>No hay archivos en esta vista.</p> : <div className="cms-grid">{visible.map(x => <article key={x.id} className="cms-item">{x.type.startsWith('video/') ? <video src={x.url} controls preload="none" /> : x.type.startsWith('image/') ? <>{/* eslint-disable-next-line @next/next/no-img-element -- signed private URLs */}<img src={x.url} alt={x.name} loading="lazy" /></> : <FaVideo aria-hidden="true" />}<div><strong>{x.name}</strong><small>{(x.size / 1000000).toFixed(2)} MB · Privado</small><button type="button" className="cms-delete-media" disabled={busy || !!deleting || !x.url.startsWith('/api/cms/multimedia?file=')} onClick={() => void removeMedia(x)} aria-label={'Eliminar ' + x.name}><FaTrashAlt aria-hidden="true" />{deleting === x.id ? 'Eliminando…' : 'Eliminar'}</button></div></article>)}</div>}
    <PortadaEditor media={items} deletedIds={deletedIds} locked={!!deleting} />
    <div className="cms-pages"><button type="button" disabled={page === 0 || loading || busy || !!deleting} onClick={() => setPage(p => p - 1)}>Anterior</button><span>Página {page + 1}</span><button type="button" disabled={!more || loading || busy || !!deleting} onClick={() => setPage(p => p + 1)}>Siguiente</button></div>
  </section>;
}
