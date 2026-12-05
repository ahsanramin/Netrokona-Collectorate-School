"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-session";
type Review={_id:string;name:string;message:string;rating:number;image?:string};
export function ReviewsSection(){
 const {user}=useAuth(); const [reviews,setReviews]=useState<Review[]>([]); const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [message,setMessage]=useState(""); const [rating,setRating]=useState(5); const [sending,setSending]=useState(false);
 useEffect(()=>{api.get<any>("/api/reviews").then(r=>setReviews(r?.data?.items||[])).catch(()=>{})},[]);
 useEffect(()=>{if(user){setName(user.name||"");setEmail(user.email||"")}},[user]);
 async function submit(e:React.FormEvent){e.preventDefault();setSending(true);try{await api.post("/api/reviews",{name,email,message,rating,image:user?.image||""});toast.success("Thank you. Your review was sent to admin for approval.");setMessage("");}catch(err:any){toast.error(err?.message||"Could not submit review.");}finally{setSending(false)}}
 return <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8"><div className="text-center"><p className="text-xs font-black uppercase tracking-[.25em] text-emerald-600">Website Reviews</p><h2 className="mt-3 text-4xl font-black">Share Your Experience</h2><p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--fg-muted)]">Reviews are checked by admin before appearing here.</p></div>
 {reviews.length>0&&<div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{reviews.map(r=><article key={r._id} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"><div className="flex items-center gap-3">{r.image?<img src={r.image} alt={r.name} className="h-12 w-12 rounded-full object-cover"/>:<div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-600 font-black text-white">{r.name?.[0]||"R"}</div>}<div><h3 className="font-black">{r.name}</h3><div className="flex text-amber-500">{Array.from({length:r.rating||5}).map((_,i)=><Star key={i} className="h-4 w-4 fill-current"/>)}</div></div></div><p className="mt-4 text-sm leading-7 text-[var(--fg-muted)]">{r.message}</p></article>)}</div>}
 <form onSubmit={submit} className="mx-auto mt-10 max-w-3xl rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl">
 <div className="mb-5 flex justify-center gap-1">{[1,2,3,4,5].map(n=><button type="button" key={n} onClick={()=>setRating(n)} aria-label={`${n} stars`}><Star className={`h-8 w-8 ${n<=rating?"fill-amber-400 text-amber-400":"text-gray-300"}`}/></button>)}</div>
 <div className="grid gap-4 sm:grid-cols-2"><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="h-12 rounded-xl border border-[var(--border)] bg-transparent px-4"/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email (optional)" className="h-12 rounded-xl border border-[var(--border)] bg-transparent px-4"/></div>
 <textarea required value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your review of this website" className="mt-4 min-h-32 w-full rounded-xl border border-[var(--border)] bg-transparent p-4"/>
 <button disabled={sending} className="mt-4 w-full rounded-xl bg-emerald-700 py-3 font-black text-white disabled:opacity-60">{sending?"Sending...":"Submit Review"}</button></form></section>
}
