"use client";
import {useEffect,useState} from 'react';
import HeroCarousel from './HeroCarousel';
import './portada-carousel.css';
type Slide={id:string;name:string;type:string;url:string;fit?:'cover'|'contain'};
export default function PortadaCarousel(){
 const [items,setItems]=useState<Slide[]>([]);const [index,setIndex]=useState(0);const [paused,setPaused]=useState(false);
 useEffect(()=>{if(!['localhost','127.0.0.1','[::1]'].includes(window.location.hostname))return;let active=true;fetch('/api/portada-local',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(active&&Array.isArray(d?.items))setItems(d.items);}).catch(()=>{});return()=>{active=false;};},[]);
 const current=items.length?items[index%items.length]:undefined;
 useEffect(()=>{if(!current||current.type==='video'||items.length<2||paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=window.setTimeout(()=>setIndex(i=>(i+1)%items.length),6500);return()=>window.clearTimeout(timer);},[current,items.length,paused]);
 if(!current)return <HeroCarousel/>;
 return <div className="cv-local-carousel" aria-label="Portada multimedia de pruebas">{current.type==='video'?<video key={current.id} src={current.url} controls playsInline preload="metadata"/>:<>{/* eslint-disable-next-line @next/next/no-img-element -- local development route */}<img src={current.url} alt={current.name} style={{objectFit:current.fit==='contain'?'contain':'cover'}}/></>}{items.length>1&&<><button type="button" className="cv-prev" aria-label="Anterior" onClick={()=>setIndex(i=>(i+items.length-1)%items.length)}>‹</button><button type="button" className="cv-next" aria-label="Siguiente" onClick={()=>setIndex(i=>(i+1)%items.length)}>›</button><span className="cv-count">{index%items.length+1} / {items.length}</span>{current.type!=='video'&&<button type="button" className="cv-pause" onClick={()=>setPaused(p=>!p)}>{paused?'Reanudar':'Pausar'}</button>}</>}</div>;
}
