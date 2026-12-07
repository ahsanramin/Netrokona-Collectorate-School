"use client";import {useEffect,useState} from "react";import {api,extractArray} from "@/lib/api";
const input="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm";

export default function Page(){
 const [items,setItems]=useState<any[]>([]);const [f,setF]=useState({className:"",section:"",session:"2027",shift:""});
 async function load(){const q=new URLSearchParams(Object.entries(f).filter(([,v])=>v) as any).toString();const r:any=await api.get(`/api/ems/routine?${q}`);setItems(extractArray(r));}
 useEffect(()=>{load();},[]);
 return <main className="mx-auto max-w-6xl space-y-6 px-4 py-12">
  <section className="rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-600 p-8 text-white"><p className="text-xs font-black uppercase tracking-[.25em] text-amber-200">Netrokona Collectorate School EMS</p><h1 className="mt-3 text-4xl font-black">Class Routine</h1><p className="mt-2 text-emerald-50">Published class routine by class, section, shift and session.</p></section>
  <form onSubmit={e=>{e.preventDefault();load();}} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:grid-cols-5">
   {["className","section","session"].map(k=><input key={k} className={input} placeholder={k} value={(f as any)[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
   <select className={input} value={f.shift} onChange={e=>setF({...f,shift:e.target.value})}><option value="">All Shifts</option><option>Day</option><option>Morning</option></select>
   <button className="rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white">Search</button></form>
  <section className="grid gap-4 md:grid-cols-2">{items.map(x=><article key={x._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm"><h2 className="text-xl font-black">{x.title}</h2><p className="mt-1 text-sm text-[var(--fg-muted)]">Class {x.className} · Section {x.section} · {x.shift} Shift · Session {x.session}</p><p className="mt-2 text-sm">{[x.day,x.period&&`Period ${x.period}`,x.time,x.subject,x.teacher].filter(Boolean).join(" · ")}</p>{x.description&&<p className="mt-2 text-sm">{x.description}</p>}{x.fileUrl&&<a className="mt-3 inline-block font-bold text-emerald-700" href={x.fileUrl} target="_blank">Open file</a>}</article>)}</section>
  {!items.length&&<p className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">No published routine items found yet.</p>}
 </main>;
}
