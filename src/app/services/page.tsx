"use client";
import { useState } from "react";
import { api } from "@/lib/api";
const services=["Testimonial","Transfer Certificate","Character Certificate","Studentship Certificate","Study Certificate","Transcript","Admit Card","Library Card","Leave Application","Correction of Name","Change Address and Contact","Other Service"];
export default function ServicesPage(){
 const [f,setF]=useState({serviceType:services[0],applicantName:"",className:"",roll:"",phone:"",email:"",details:""}); const [msg,setMsg]=useState("");
 async function submit(e:any){e.preventDefault(); const r:any=await api.post("/api/ems/services",f); setMsg(r?.success===false?r.message:`Application submitted. Tracking ID: ${r?.trackingId||"saved"}. Payment status: ${r?.paymentStatus||"unpaid"}.`);}
 return <main className="mx-auto max-w-4xl px-4 py-12"><section className="rounded-[2rem] bg-gradient-to-br from-emerald-950 to-amber-700 p-8 text-white"><h1 className="text-4xl font-black">School Service Application</h1><p className="mt-2">Apply for certificates and student services. The school office will confirm any fee and payment manually until online payment is connected.</p></section>
 <form onSubmit={submit} className="mt-6 grid gap-4 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 sm:grid-cols-2"><label className="text-xs font-bold uppercase sm:col-span-2">Service<select className="mt-1 w-full rounded-xl border p-3" value={f.serviceType} onChange={e=>setF({...f,serviceType:e.target.value})}>{services.map(s=><option key={s}>{s}</option>)}</select></label>
 {(["applicantName","className","roll","phone","email"] as const).map(k=><label key={k} className="text-xs font-bold uppercase">{k}<input required={["applicantName","phone"].includes(k)} type={k==="email"?"email":"text"} className="mt-1 w-full rounded-xl border p-3 normal-case" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}
 <label className="text-xs font-bold uppercase sm:col-span-2">Details<textarea className="mt-1 min-h-32 w-full rounded-xl border p-3 normal-case" value={f.details} onChange={e=>setF({...f,details:e.target.value})}/></label><button className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white sm:col-span-2">Submit Application</button>{msg&&<p className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-900 sm:col-span-2">{msg}</p>}</form></main>;
}
