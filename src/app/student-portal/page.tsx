"use client";import {useEffect,useState} from "react";import {api,extractArray} from "@/lib/api";
const input="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm";

export default function Page(){
 const [f,setF]=useState({studentId:"",phone:""});const [data,setData]=useState<any>(null);const [msg,setMsg]=useState("");
 async function lookup(e:any){e.preventDefault();const r:any=await api.get(`/api/ems/student-portal?studentId=${encodeURIComponent(f.studentId)}&phone=${encodeURIComponent(f.phone)}`);if(r?.success===false){setMsg(r.message);setData(null);}else{setData(r);setMsg("");}}
 const s=data?.student,a=data?.attendanceSummary;
 return <main className="mx-auto max-w-5xl space-y-6 px-4 py-12">
  <section className="rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-600 p-8 text-white"><h1 className="text-4xl font-black">Student / Guardian Portal</h1><p className="mt-2">Use student ID or roll with guardian phone number.</p></section>
  <form onSubmit={lookup} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:grid-cols-[1fr_1fr_auto]"><input required className={input} placeholder="Student ID or Roll" value={f.studentId} onChange={e=>setF({...f,studentId:e.target.value})}/><input required className={input} placeholder="Guardian phone" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/><button className="rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white">Open Portal</button></form>
  {msg&&<p className="rounded-xl bg-red-50 p-4 font-semibold text-red-700">{msg}</p>}
  {data&&<><section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6"><h2 className="text-2xl font-black">{s.name}</h2><p className="mt-1">{s.studentId} · Roll {s.roll} · Class {s.className} · Section {s.section} · {s.shift} Shift · Session {s.session}</p><p>Guardian: {s.guardianName||"—"} · Status: {s.status}</p>
  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6">{["total","present","absent","late","leave","attendanceRate"].map(k=><div key={k} className="rounded-2xl bg-emerald-50 p-3 text-center text-emerald-950"><p className="text-2xl font-black">{a[k]}{k==="attendanceRate"?"%":""}</p><p className="text-xs font-bold capitalize">{k}</p></div>)}</div></section>
  <section className="grid gap-6 md:grid-cols-2"><div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6"><h2 className="text-xl font-black">Recent Attendance</h2>{data.recentAttendance.map((r:any)=><p key={r._id} className="mt-2 flex justify-between text-sm"><span>{r.date}</span><b className="capitalize">{r.status}</b></p>)}{!data.recentAttendance.length&&<p className="mt-2 text-sm">No attendance records yet.</p>}</div>
  <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6"><h2 className="text-xl font-black">Published Results</h2>{data.results.map((r:any)=><div key={r._id} className="mt-3 rounded-xl bg-emerald-50 p-3 text-emerald-950"><b>{r.examName}</b><p className="text-sm">{r.obtainedMarks}/{r.totalMarks} · GPA {r.gpa} · Grade {r.grade} · Position {r.position||"—"}</p></div>)}{!data.results.length&&<p className="mt-2 text-sm">No published results yet.</p>}</div></section></>}
 </main>;
}
