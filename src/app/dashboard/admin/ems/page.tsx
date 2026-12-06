"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, extractArray } from "@/lib/api";

type Any = Record<string, any>;
const input = "w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--fg)]";
const btn = "rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50";
const card = "rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm";
const tabs = ["Students","Attendance","Results","Services","Admission Events","Payments"] as const;

export default function EmsAdminPage(){
  const [tab,setTab]=useState<(typeof tabs)[number]>("Students");
  const [students,setStudents]=useState<Any[]>([]); const [results,setResults]=useState<Any[]>([]);
  const [services,setServices]=useState<Any[]>([]); const [events,setEvents]=useState<Any[]>([]);
  const [admissions,setAdmissions]=useState<Any[]>([]); const [msg,setMsg]=useState(""); const [search,setSearch]=useState("");
  const [student,setStudent]=useState({name:"",roll:"",className:"Six",section:"Ka",session:"2027",shift:"Day",department:"",guardianName:"",guardianPhone:""});
  const [att,setAtt]=useState({date:new Date().toISOString().slice(0,10),className:"Six",section:"Ka",session:"2027",shift:"Day"});
  const [marks,setMarks]=useState<Record<string,string>>({});
  const [result,setResult]=useState({studentName:"",roll:"",className:"Six",section:"Ka",session:"2027",shift:"Day",examName:"",totalMarks:"",obtainedMarks:"",gpa:"",grade:"",position:""});
  const [event,setEvent]=useState({title:"",className:"Six",shift:"Day",session:"2027",department:"",endDate:"",applicationFee:"150"});

  const load=useCallback(async()=>{
    const [a,b,c,d,e]=await Promise.all([api.get("/api/ems/students?limit=1000"),api.get("/api/ems/results"),api.get("/api/ems/services"),api.get("/api/ems/admission-events"),api.get("/api/admissions")]);
    setStudents(extractArray(a)); setResults(extractArray(b)); setServices(extractArray(c)); setEvents(extractArray(d)); setAdmissions(extractArray(e));
  },[]);
  useEffect(()=>{load();},[load]);
  const filtered=useMemo(()=>students.filter(s=>JSON.stringify(s).toLowerCase().includes(search.toLowerCase())),[students,search]);
  const attStudents=students.filter(s=>s.className===att.className&&s.section===att.section&&s.session===att.session);
  async function act(p:Promise<any>,ok:string){const r:any=await p; setMsg(r?.success===false?r.message:ok); await load();}
  const F=({label,...p}:any)=>(<label className="block text-xs font-bold uppercase tracking-wide text-[var(--fg-muted)]">{label}<input className={input+" mt-1 normal-case tracking-normal"} {...p}/></label>);

  return <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
    <header className="rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-600 p-6 text-white">
      <p className="text-xs font-black uppercase tracking-[.25em] text-amber-200">Education Management System</p>
      <h1 className="mt-2 text-3xl font-black">EMS Control Centre</h1>
      <p className="mt-2 max-w-3xl text-sm text-emerald-50">Students, attendance, results, service applications, admission events and manual payment status. Online payment gateway will be connected later.</p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold"><span className="rounded-full bg-white/15 px-3 py-1">{students.length} Students</span><span className="rounded-full bg-white/15 px-3 py-1">{results.length} Results</span><span className="rounded-full bg-white/15 px-3 py-1">{services.length} Services</span><Link className="rounded-full bg-white px-3 py-1 text-emerald-900" href="/ems">Public EMS</Link></div>
    </header>
    <nav className="flex gap-2 overflow-x-auto pb-1">{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${tab===t?"bg-emerald-700 text-white":"bg-[var(--card)] text-[var(--fg)] border border-[var(--border)]"}`}>{t}</button>)}</nav>
    {msg&&<p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">{msg}</p>}

    {tab==="Students"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(api.post("/api/ems/students",student),"Student added.");}}>
        <h2 className="text-xl font-black">Add Student</h2>
        {(["name","roll","className","section","session","department","guardianName","guardianPhone"] as const).map(k=><F key={k} label={k} required={["name","roll","className","section","session"].includes(k)} value={student[k]} onChange={(e:any)=>setStudent({...student,[k]:e.target.value})}/>)}
        <label className="block text-xs font-bold uppercase">Shift<select className={input+" mt-1"} value={student.shift} onChange={e=>setStudent({...student,shift:e.target.value})}><option>Day</option><option>Morning</option></select></label>
        <button className={btn}>Add Student</button>
      </form>
      <div className={card}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-black">Students</h2><input className={input+" max-w-xs"} placeholder="Search name, roll, phone" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="mt-4 space-y-2">{filtered.map(s=><div key={s._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] p-3"><div><b>{s.name}</b><p className="text-sm text-[var(--fg-muted)]">Roll {s.roll} · Class {s.className} · Section {s.section} · {s.session} · {s.shift}</p></div><button className="text-sm font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/students/${s._id}`),"Student deleted.")}>Delete</button></div>)}{!filtered.length&&<p className="text-sm">No students yet.</p>}</div></div>
    </section>}

    {tab==="Attendance"&&<section className={card+" space-y-4"}><h2 className="text-xl font-black">Mark Attendance</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{(["date","className","section","session"] as const).map(k=><F key={k} label={k} type={k==="date"?"date":"text"} value={att[k]} onChange={(e:any)=>setAtt({...att,[k]:e.target.value})}/>)}<label className="block text-xs font-bold uppercase">Shift<select className={input+" mt-1"} value={att.shift} onChange={e=>setAtt({...att,shift:e.target.value})}><option>Day</option><option>Morning</option></select></label></div>
      <div className="space-y-2">{attStudents.map(s=><div key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-3"><span><b>{s.name}</b> · Roll {s.roll}</span><select className={input+" max-w-40"} value={marks[s._id]||"present"} onChange={e=>setMarks({...marks,[s._id]:e.target.value})}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="leave">Leave</option></select></div>)}{!attStudents.length&&<p>No students match this class, section and session.</p>}</div>
      <button className={btn} disabled={!attStudents.length} onClick={()=>act(api.post("/api/ems/attendance",{...att,records:attStudents.map(s=>({studentId:s._id,studentName:s.name,roll:s.roll,className:s.className,section:s.section,session:s.session,shift:s.shift,status:marks[s._id]||"present"}))}),"Attendance saved.")}>Save Attendance</button>
    </section>}

    {tab==="Results"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(api.post("/api/ems/results",{...result,totalMarks:Number(result.totalMarks),obtainedMarks:Number(result.obtainedMarks),gpa:Number(result.gpa)}),"Result added.");}}><h2 className="text-xl font-black">Add Result</h2>
      {(["studentName","roll","className","section","session","examName","totalMarks","obtainedMarks","gpa","grade","position"] as const).map(k=><F key={k} label={k} required={["studentName","roll","className","examName"].includes(k)} value={result[k]} onChange={(e:any)=>setResult({...result,[k]:e.target.value})}/>)}<button className={btn}>Publish Result</button></form>
      <div className={card}><h2 className="text-xl font-black">Results</h2><div className="mt-4 space-y-2">{results.map(r=><div key={r._id} className="flex justify-between gap-3 rounded-2xl border border-[var(--border)] p-3"><div><b>{r.studentName}</b><p className="text-sm">{r.examName} · Class {r.className} · Roll {r.roll} · GPA {r.gpa} · {r.grade}</p></div><button className="font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/results/${r._id}`),"Result deleted.")}>Delete</button></div>)}</div></div>
    </section>}

    {tab==="Services"&&<section className={card}><h2 className="text-xl font-black">Service Applications</h2><div className="mt-4 space-y-3">{services.map(s=><div key={s._id} className="rounded-2xl border border-[var(--border)] p-4"><b>{s.serviceType}</b><p className="text-sm">{s.applicantName} · {s.phone} · {s.trackingId}</p><p className="text-sm text-[var(--fg-muted)]">{s.details}</p><div className="mt-3 flex flex-wrap gap-2">{["pending","approved","completed","rejected"].map(st=><button key={st} className="rounded-full border px-3 py-1 text-xs font-bold capitalize" onClick={()=>act(api.patch(`/api/ems/services/${s._id}`,{status:st}),"Service updated.")}>{st}</button>)}{["unpaid","paid","waived"].map(st=><button key={st} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize text-amber-900" onClick={()=>act(api.patch(`/api/ems/services/${s._id}`,{paymentStatus:st}),"Payment status updated.")}>Payment: {st}</button>)}</div><p className="mt-2 text-xs font-bold">Status: {s.status} · Payment: {s.paymentStatus}</p></div>)}{!services.length&&<p>No service applications yet.</p>}</div></section>}

    {tab==="Admission Events"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(api.post("/api/ems/admission-events",{...event,applicationFee:Number(event.applicationFee)}),"Admission event added.");}}><h2 className="text-xl font-black">Add Admission Event</h2>
      {(["title","className","session","department","endDate","applicationFee"] as const).map(k=><F key={k} label={k} type={k==="endDate"?"date":"text"} required={["title","className","session"].includes(k)} value={event[k]} onChange={(e:any)=>setEvent({...event,[k]:e.target.value})}/>)}<label className="block text-xs font-bold uppercase">Shift<select className={input+" mt-1"} value={event.shift} onChange={e=>setEvent({...event,shift:e.target.value})}><option>Day</option><option>Morning</option></select></label><button className={btn}>Add Event</button></form>
      <div className={card}><h2 className="text-xl font-black">Active Admission Events</h2><div className="mt-4 space-y-2">{events.map(e=><div key={e._id} className="flex justify-between rounded-2xl border border-[var(--border)] p-3"><div><b>{e.title}</b><p className="text-sm">Class {e.className} · {e.shift} · {e.session} · Fee {e.applicationFee} BDT · Ends {e.endDate}</p></div><button className="font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/admission-events/${e._id}`),"Event deleted.")}>Delete</button></div>)}</div><Link className="mt-4 inline-block font-bold text-emerald-700" href="/dashboard/admin/admissions">Open admission applications</Link></div>
    </section>}

    {tab==="Payments"&&<section className={card}><h2 className="text-xl font-black">Manual Payment Status</h2><p className="mt-1 text-sm text-[var(--fg-muted)]">No online gateway is connected yet. Mark payment manually after school office confirmation.</p><div className="mt-4 space-y-3">{admissions.map(a=><div key={a._id} className="rounded-2xl border border-[var(--border)] p-4"><b>{a.studentName}</b><p className="text-sm">Class {a.classApplyingFor} · {a.trackingId||"No tracking ID"} · Fee {a.applicationFee??150} BDT · Payment {a.paymentStatus||"unpaid"}</p><div className="mt-2 flex gap-2">{["unpaid","pending","paid","waived"].map(st=><button key={st} className="rounded-full border px-3 py-1 text-xs font-bold capitalize" onClick={()=>act(api.patch(`/api/admissions/${a._id}`,{paymentStatus:st}),"Payment status updated.")}>{st}</button>)}</div></div>)}{!admissions.length&&<p>No admission applications yet.</p>}</div></section>}
  </div>;
}
