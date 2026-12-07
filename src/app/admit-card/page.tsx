"use client";import {useEffect,useState} from "react";import {api,extractArray} from "@/lib/api";
const input="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm";

export default function Page(){
 const [f,setF]=useState({trackingId:"",phone:""});const [card,setCard]=useState<any>(null);const [msg,setMsg]=useState("");
 async function lookup(e:any){e.preventDefault();const r:any=await api.get(`/api/admissions/admit-card?trackingId=${encodeURIComponent(f.trackingId)}&phone=${encodeURIComponent(f.phone)}`);if(r?.success===false){setMsg(r.message);setCard(null);}else{setCard(r);setMsg("");}}
 return <main className="mx-auto max-w-4xl space-y-6 px-4 py-12">
  <section className="rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-600 p-8 text-white print:hidden"><h1 className="text-4xl font-black">Admission Admit Card</h1><p className="mt-2">Available after application approval and payment confirmation.</p></section>
  <form onSubmit={lookup} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:grid-cols-[1fr_1fr_auto] print:hidden"><input required className={input} placeholder="Tracking ID" value={f.trackingId} onChange={e=>setF({...f,trackingId:e.target.value})}/><input required className={input} placeholder="Phone number" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/><button className="rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white">Get Admit Card</button></form>
  {msg&&<p className="rounded-xl bg-red-50 p-4 font-semibold text-red-700 print:hidden">{msg}</p>}
  {card&&<section className="rounded-[2rem] border-4 border-emerald-800 bg-white p-8 text-emerald-950 shadow-xl">
   <div className="text-center"><h2 className="text-2xl font-black">Netrokona Collectorate School</h2><p>EIIN 138346 · Admission Admit Card</p></div>
   <div className="mt-6 flex flex-wrap gap-6">{card.photo&&<img src={card.photo} alt="Applicant" className="h-36 w-32 rounded-2xl object-cover border"/>}
   <div className="space-y-2 text-base"><p><b>Name:</b> {card.studentName}</p><p><b>Tracking ID:</b> {card.trackingId}</p><p><b>Class:</b> {card.classApplyingFor} · {card.shift} Shift · Session {card.session}</p><p><b>Department:</b> {card.department||"—"}</p><p><b>Father:</b> {card.fatherName}</p><p><b>Mother:</b> {card.motherName}</p><p><b>Guardian:</b> {card.guardianName||"—"}</p><p><b>Phone:</b> {card.phone}</p><p><b>Status:</b> {card.status} · Payment {card.paymentStatus}</p></div></div>
   <div className="mt-8 flex justify-between text-sm"><span>Applicant Signature</span><span>Principal Signature</span></div>
   <button onClick={()=>window.print()} className="mt-8 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white print:hidden">Print Admit Card</button>
  </section>}
 </main>;
}
