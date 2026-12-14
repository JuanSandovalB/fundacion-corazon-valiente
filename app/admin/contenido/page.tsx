"use client";
import { useEffect, useState } from 'react';
import { defaultPortadaText, textLimits, type PortadaText } from '@/lib/cmsPortadaText';
import './contenido.css';
const fields = [{key:'title', label:'Título principal'},{key:'highlight', label:'Frase destacada'},{key:'description', label:'Descripción'}] as const;
export default function ContenidoPage(){
  const [draft,setDraft]=useState<PortadaText>(defaultPortadaText);
  const [saved,setSaved]=useState<PortadaText>(defaultPortadaText);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  useEffect(()=>{let active=true; fetch('/api/cms/contenido',{cache:'no-store'}).then(async r=>{const d=await r.json(); if(!r.ok)throw new Error(d.error); if(active){setDraft(d.content);setSaved(d.content);setReady(true);}}).catch(e=>{if(active)setMessage(e.message);}); return()=>{active=false;};},[]);
  async function save(){setBusy(true);setMessage('');try{const r=await fetch('/api/cms/contenido',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});const d=await r.json();if(!r.ok)throw new Error(d.error);setSaved(d.content);setDraft(d.content);setMessage('Textos de pruebas guardados.');}catch(e){setMessage(e instanceof Error?e.message:'Error al guardar.');}finally{setBusy(false);}}
  const dirty=JSON.stringify(draft)!==JSON.stringify(saved);
  return <section className="cv-content-editor"><header><small>GESTIÓN DE CONTENIDOS · PRUEBAS</small><h1>Textos de portada</h1><p>Personaliza el mensaje de bienvenida sin editar código.</p></header><p className="cv-content-note">Los cambios se guardan en el entorno de pruebas configurado. No modifican la web publicada.</p><div className="cv-content-grid"><form onSubmit={e=>{e.preventDefault();void save();}}><h2>Editar contenido</h2>{fields.map(({key,label})=><label key={key}>{label}{key==='description'?<textarea required rows={6} maxLength={textLimits[key]} disabled={!ready||busy} value={draft[key]} onChange={e=>setDraft(v=>({...v,[key]:e.target.value}))}/>:<input required maxLength={textLimits[key]} disabled={!ready||busy} value={draft[key]} onChange={e=>setDraft(v=>({...v,[key]:e.target.value}))}/>}<small>{draft[key].length} / {textLimits[key]}</small></label>)}<div className="cv-content-actions"><button type="submit" disabled={!ready||busy||!dirty}>{busy?'Guardando…':'Guardar cambios'}</button><button type="button" disabled={!ready||busy} onClick={()=>setDraft(defaultPortadaText)}>Restaurar texto original</button><button type="button" disabled={!ready||busy||!dirty} onClick={()=>setDraft(saved)}>Descartar cambios</button></div>{message&&<p role="status">{message}</p>}</form><aside><small>VISTA PREVIA</small><h2>{draft.title}<span>{draft.highlight}</span></h2><p>{draft.description}</p><a href="/" target="_blank" rel="noreferrer">Ver portada local ↗</a></aside></div></section>;
}
