"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, extractArray } from "@/lib/api";
type Any=Record<string,any>;
const input="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--fg)]";
const btn="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50";
const ghost="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-bold";
const card="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm";
const tabs=["Students","Academic Units","Attendance","Results","Routine","Syllabus","Services","Admission Events","Payments"] as const;
const esc=(v:any)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] as string));
export default function EmsAdminPage(){
 const [tab,setTab]=useState<(typeof tabs)[number]>("Students");
 const [students,setStudents]=useState<Any[]>([]);const [results,setResults]=useState<Any[]>([]);const [services,setServices]=useState<Any[]>([]);
 const [events,setEvents]=useState<Any[]>([]);const [admissions,setAdmissions]=useState<Any[]>([]);const [units,setUnits]=useState<Any[]>([]);
 const [routine,setRoutine]=useState<Any[]>([]);const [syllabus,setSyllabus]=useState<Any[]>([]);const [attHistory,setAttHistory]=useState<Any[]>([]);const [attSummary,setAttSummary]=useState<any>(null);
 const [msg,setMsg]=useState("");const [search,setSearch]=useState("");
 const emptyStudent={name:"",studentId:"",photo:"",roll:"",className:"Six",section:"Ka",session:"2027",shift:"Day",department:"",guardianName:"",guardianPhone:"",email:"",address:"",status:"active"};
 const [student,setStudent]=useState<any>(emptyStudent);const [editStudentId,setEditStudentId]=useState("");
 const [unit,setUnit]=useState<any>({type:"class",name:"",order:"0",active:true});const [editUnitId,setEditUnitId]=useState("");
 const [att,setAtt]=useState({date:new Date().toISOString().slice(0,10),className:"Six",section:"Ka",session:"2027",shift:"Day"});
 const [marks,setMarks]=useState<Record<string,string>>({});
 const emptyResult={studentName:"",roll:"",className:"Six",section:"Ka",session:"2027",shift:"Day",examName:"",totalMarks:"",obtainedMarks:"",gpa:"",grade:"",position:"",remarks:"",published:true};
 const [result,setResult]=useState<any>(emptyResult);const [editResultId,setEditResultId]=useState("");
 const emptyContent={title:"",className:"Six",section:"Ka",session:"2027",shift:"Day",department:"",day:"Saturday",period:"1",time:"",subject:"",teacher:"",description:"",fileUrl:"",order:"0",active:true};
 const [routineForm,setRoutineForm]=useState<any>(emptyContent);const [editRoutineId,setEditRoutineId]=useState("");
 const [syllabusForm,setSyllabusForm]=useState<any>({...emptyContent,title:""});const [editSyllabusId,setEditSyllabusId]=useState("");
 const [event,setEvent]=useState({title:"",className:"Six",shift:"Day",session:"2027",department:"",endDate:"",applicationFee:"150"});
 const load=useCallback(async()=>{
  const r=await Promise.all([api.get("/api/ems/students"),api.get("/api/ems/results"),api.get("/api/ems/services"),api.get("/api/ems/admission-events"),api.get("/api/admissions"),api.get("/api/ems/academic-units"),api.get("/api/ems/routine?all=1"),api.get("/api/ems/syllabus?all=1")]);
  setStudents(extractArray(r[0]));setResults(extractArray(r[1]));setServices(extractArray(r[2]));setEvents(extractArray(r[3]));setAdmissions(extractArray(r[4]));setUnits(extractArray(r[5]));setRoutine(extractArray(r[6]));setSyllabus(extractArray(r[7]));
 },[]);
 useEffect(()=>{load();},[load]);
 const filtered=useMemo(()=>students.filter(s=>JSON.stringify(s).toLowerCase().includes(search.toLowerCase())),[students,search]);
 const attStudents=students.filter(s=>s.className===att.className&&s.section===att.section&&s.session===att.session);
 const merit=useMemo(()=>[...results].sort((a,b)=>(Number(b.obtainedMarks)||0)-(Number(a.obtainedMarks)||0)||(Number(b.gpa)||0)-(Number(a.gpa)||0)),[results]);
 async function act(p:Promise<any>,ok:string){const r:any=await p;setMsg(r?.success===false?r.message:(r?.message&&ok.includes("Imported")?r.message:ok));await load();return r;}
 const F=({label,...p}:any)=>(<label className="block text-xs font-bold uppercase tracking-wide text-[var(--fg-muted)]">{label}<input className={input+" mt-1 normal-case tracking-normal"} {...p}/></label>);
 const Sel=({label,value,onChange,options}:any)=>(<label className="block text-xs font-bold uppercase tracking-wide text-[var(--fg-muted)]">{label}<select className={input+" mt-1"} value={value} onChange={onChange}>{options.map((o:string)=><option key={o} value={o}>{o}</option>)}</select></label>);
 function printIdCard(s:any){
  const w=window.open("","_blank","width=500,height=700");if(!w)return;
  w.document.write(`<html><head><title>Student ID Card</title><style>body{font-family:Arial;display:flex;justify-content:center;padding:30px}.card{width:340px;border:3px solid #065f46;border-radius:22px;padding:22px;text-align:center;background:linear-gradient(160deg,#ecfdf5,#fff7ed)}img{width:110px;height:110px;object-fit:cover;border-radius:50%;border:4px solid #d97706}.ph{width:110px;height:110px;border-radius:50%;background:#065f46;color:#fff;display:flex;align-items:center;justify-content:center;font-size:42px;margin:auto}h1{font-size:19px;color:#064e3b}h2{font-size:24px;margin:10px 0}p{margin:5px}</style></head><body><div class="card"><h1>Netrokona Collectorate School</h1><p>EIIN 138346 · Student ID Card</p>${s.photo?`<img src="${esc(s.photo)}"/>`:`<div class="ph">${esc((s.name||"S")[0])}</div>`}<h2>${esc(s.name)}</h2><p><b>ID:</b> ${esc(s.studentId||s._id)}</p><p>Class ${esc(s.className)} · Section ${esc(s.section)} · Roll ${esc(s.roll)}</p><p>${esc(s.shift)} Shift · Session ${esc(s.session)}</p><p>Guardian: ${esc(s.guardianName||"—")}</p><p>${esc(s.guardianPhone||"")}</p></div><script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
 }
 function exportCsv(){
  const heads=["studentId","name","roll","className","section","session","shift","department","guardianName","guardianPhone","email","address","status"];
  const csv=[heads.join(","),...students.map(s=>heads.map(h=>`"${String(s[h]??"").replace(/"/g,'""')}"`).join(","))].join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="ems-students.csv";a.click();URL.revokeObjectURL(a.href);
 }
 async function importCsv(file:File){
  const text=await file.text();const lines=text.trim().split(/\r?\n/);if(lines.length<2)return;
  const heads=lines[0].split(",").map(h=>h.trim().replace(/^"|"$/g,""));
  const rows=lines.slice(1).map(line=>{const vals=line.match(/("([^"]|"")*"|[^,]*)/g)?.filter((_,i,arr)=>i<arr.length-1)||[];const o:any={};heads.forEach((h,i)=>o[h]=(vals[i]||"").trim().replace(/^"|"$/g,"").replace(/""/g,'"'));return o;});
  await act(api.post("/api/ems/students/import",{students:rows}),"Imported students.");
 }
 async function loadAttendanceHistory(){
  const q=new URLSearchParams(att).toString();const r:any=await api.get(`/api/ems/attendance/summary?${q}`);
  if(r?.success===false){setMsg(r.message);return;}setAttSummary(r.summary);setAttHistory(r.records||[]);
 }
 const contentForm=(form:any,setForm:any,editId:string,setEditId:any,route:string,label:string)=>(
  <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();const payload={...form,order:Number(form.order)};act(editId?api.patch(`/api/ems/${route}/${editId}`,payload):api.post(`/api/ems/${route}`,payload),`${label} saved.`);setEditId("");setForm(emptyContent);}}>
   <h2 className="text-xl font-black">{editId?"Edit":"Add"} {label}</h2>
   {["title","className","section","session","department","day","period","time","subject","teacher","fileUrl","order"].map(k=><F key={k} label={k} required={k==="title"} value={form[k]} onChange={(e:any)=>setForm({...form,[k]:e.target.value})}/>)}
   <Sel label="Shift" value={form.shift} onChange={(e:any)=>setForm({...form,shift:e.target.value})} options={["Day","Morning"]}/>
   <label className="block text-xs font-bold uppercase">Description<textarea className={input+" mt-1"} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
   <label className="flex gap-2 text-sm font-bold"><input type="checkbox" checked={!!form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active / Published</label>
   <div className="flex gap-2"><button className={btn}>{editId?"Update":"Add"} {label}</button>{editId&&<button type="button" className={ghost} onClick={()=>{setEditId("");setForm(emptyContent);}}>Cancel</button>}</div>
  </form>);
 const contentList=(items:any[],setForm:any,setEditId:any,route:string,label:string)=>(
  <div className={card}><h2 className="text-xl font-black">{label} Items</h2><div className="mt-4 space-y-2">{items.map(x=><div key={x._id} className="rounded-2xl border border-[var(--border)] p-3"><div className="flex flex-wrap justify-between gap-2"><div><b>{x.title}</b><p className="text-sm text-[var(--fg-muted)]">Class {x.className} · {x.section} · {x.day} · Period {x.period} · {x.time} · {x.subject} · {x.teacher} · {x.active?"Active":"Hidden"}</p>{x.description&&<p className="text-sm mt-1">{x.description}</p>}{x.fileUrl&&<a className="text-sm font-bold text-emerald-700" href={x.fileUrl} target="_blank">Open file</a>}</div><div className="flex gap-2"><button className={ghost} onClick={()=>{setForm({...emptyContent,...x,order:String(x.order??0)});setEditId(x._id);}}>Edit</button><button className="text-sm font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/${route}/${x._id}`),`${label} deleted.`)}>Delete</button></div></div></div>)}{!items.length&&<p>No items yet.</p>}</div></div>);

 return <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
  <header className="rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-600 p-6 text-white">
   <p className="text-xs font-black uppercase tracking-[.25em] text-amber-200">Education Management System · Phase 2</p>
   <h1 className="mt-2 text-3xl font-black">EMS Control Centre</h1>
   <p className="mt-2 max-w-3xl text-sm text-emerald-50">Students, academic units, attendance reports, merit list, routine, syllabus, services, admission events and manual payment status.</p>
   <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold"><span className="rounded-full bg-white/15 px-3 py-1">{students.length} Students</span><span className="rounded-full bg-white/15 px-3 py-1">{results.length} Results</span><span className="rounded-full bg-white/15 px-3 py-1">{routine.length} Routine</span><span className="rounded-full bg-white/15 px-3 py-1">{syllabus.length} Syllabus</span><Link className="rounded-full bg-white px-3 py-1 text-emerald-900" href="/ems">Public EMS</Link></div>
  </header>
  <nav className="flex gap-2 overflow-x-auto pb-1">{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${tab===t?"bg-emerald-700 text-white":"bg-[var(--card)] text-[var(--fg)] border border-[var(--border)]"}`}>{t}</button>)}</nav>
  {msg&&<p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">{msg}</p>}

  {tab==="Students"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
   <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(editStudentId?api.patch(`/api/ems/students/${editStudentId}`,student):api.post("/api/ems/students",student),"Student saved.");setEditStudentId("");setStudent(emptyStudent);}}>
    <h2 className="text-xl font-black">{editStudentId?"Edit":"Add"} Student</h2>
    {["name","studentId","photo","roll","className","section","session","department","guardianName","guardianPhone","email","address"].map(k=><F key={k} label={k} required={["name","roll","className","section","session"].includes(k)} value={student[k]} onChange={(e:any)=>setStudent({...student,[k]:e.target.value})}/>)}
    <Sel label="Shift" value={student.shift} onChange={(e:any)=>setStudent({...student,shift:e.target.value})} options={["Day","Morning"]}/>
    <Sel label="Status" value={student.status} onChange={(e:any)=>setStudent({...student,status:e.target.value})} options={["active","inactive","graduated"]}/>
    <div className="flex gap-2"><button className={btn}>{editStudentId?"Update":"Add"} Student</button>{editStudentId&&<button type="button" className={ghost} onClick={()=>{setEditStudentId("");setStudent(emptyStudent);}}>Cancel</button>}</div>
   </form>
   <div className={card}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-black">Students</h2><input className={input+" max-w-xs"} placeholder="Search name, ID, roll, phone" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    <div className="mt-3 flex flex-wrap gap-2"><button className={ghost} onClick={exportCsv}>Export CSV</button><label className={ghost+" cursor-pointer"}>Import CSV<input type="file" accept=".csv" className="hidden" onChange={e=>e.target.files?.[0]&&importCsv(e.target.files[0])}/></label><span className="text-xs text-[var(--fg-muted)]">CSV headers: name,roll,className,section,session,shift,department,guardianName,guardianPhone</span></div>
    <div className="mt-4 space-y-2">{filtered.map(s=><div key={s._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] p-3"><div><b>{s.name}</b><p className="text-sm text-[var(--fg-muted)]">{s.studentId||"No ID"} · Roll {s.roll} · Class {s.className} · Section {s.section} · {s.session} · {s.shift} · {s.status}</p></div><div className="flex flex-wrap gap-2"><button className={ghost} onClick={()=>printIdCard(s)}>Print ID Card</button><button className={ghost} onClick={()=>{setStudent({...emptyStudent,...s});setEditStudentId(s._id);}}>Edit</button><button className="text-sm font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/students/${s._id}`),"Student deleted.")}>Delete</button></div></div>)}{!filtered.length&&<p className="text-sm">No students yet.</p>}</div></div>
  </section>}

  {tab==="Academic Units"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
   <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(editUnitId?api.patch(`/api/ems/academic-units/${editUnitId}`,{...unit,order:Number(unit.order)}):api.post("/api/ems/academic-units",{...unit,order:Number(unit.order)}),"Academic unit saved.");setEditUnitId("");setUnit({type:"class",name:"",order:"0",active:true});}}>
    <h2 className="text-xl font-black">{editUnitId?"Edit":"Add"} Academic Unit</h2>
    <Sel label="Type" value={unit.type} onChange={(e:any)=>setUnit({...unit,type:e.target.value})} options={["class","section","session","shift","department"]}/>
    <F label="Name" required value={unit.name} onChange={(e:any)=>setUnit({...unit,name:e.target.value})}/>
    <F label="Order" type="number" value={unit.order} onChange={(e:any)=>setUnit({...unit,order:e.target.value})}/>
    <label className="flex gap-2 text-sm font-bold"><input type="checkbox" checked={!!unit.active} onChange={e=>setUnit({...unit,active:e.target.checked})}/> Active</label>
    <div className="flex gap-2"><button className={btn}>{editUnitId?"Update":"Add"} Unit</button>{editUnitId&&<button type="button" className={ghost} onClick={()=>setEditUnitId("")}>Cancel</button>}</div>
   </form>
   <div className={card}><h2 className="text-xl font-black">Classes, Sections, Sessions, Shifts, Departments</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{units.map(u=><div key={u._id} className="flex justify-between gap-2 rounded-2xl border border-[var(--border)] p-3"><div><b className="capitalize">{u.type}: {u.name}</b><p className="text-sm">Order {u.order} · {u.active?"Active":"Hidden"}</p></div><div className="flex gap-2"><button className={ghost} onClick={()=>{setUnit({...u,order:String(u.order??0)});setEditUnitId(u._id);}}>Edit</button><button className="font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/academic-units/${u._id}`),"Unit deleted.")}>Delete</button></div></div>)}{!units.length&&<p>No academic units yet. Add Class Six, Section Ka, Session 2027, Day/Morning shift and departments.</p>}</div></div>
  </section>}

  {tab==="Attendance"&&<section className="space-y-6"><div className={card+" space-y-4"}><h2 className="text-xl font-black">Mark Attendance</h2>
   <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{(["date","className","section","session"] as const).map(k=><F key={k} label={k} type={k==="date"?"date":"text"} value={att[k]} onChange={(e:any)=>setAtt({...att,[k]:e.target.value})}/>)}<Sel label="Shift" value={att.shift} onChange={(e:any)=>setAtt({...att,shift:e.target.value})} options={["Day","Morning"]}/></div>
   <div className="space-y-2">{attStudents.map(s=><div key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-3"><span><b>{s.name}</b> · Roll {s.roll}</span><select className={input+" max-w-40"} value={marks[s._id]||"present"} onChange={e=>setMarks({...marks,[s._id]:e.target.value})}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="leave">Leave</option></select></div>)}{!attStudents.length&&<p>No students match this class, section and session.</p>}</div>
   <div className="flex flex-wrap gap-2"><button className={btn} disabled={!attStudents.length} onClick={()=>act(api.post("/api/ems/attendance",{...att,records:attStudents.map(s=>({studentId:s._id,studentName:s.name,roll:s.roll,className:s.className,section:s.section,session:s.session,shift:s.shift,status:marks[s._id]||"present"}))}),"Attendance saved.")}>Save Attendance</button><button className={ghost} onClick={loadAttendanceHistory}>Load History / Report</button></div></div>
   <div className={card}><h2 className="text-xl font-black">Attendance History & Summary</h2>{attSummary?<div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">{["total","present","absent","late","leave","attendanceRate"].map(k=><div key={k} className="rounded-2xl bg-emerald-50 p-3 text-center text-emerald-950"><p className="text-2xl font-black">{attSummary[k]}{k==="attendanceRate"?"%":""}</p><p className="text-xs font-bold capitalize">{k}</p></div>)}</div>:<p className="mt-2 text-sm">Choose date/class/section, then load history.</p>}
   <div className="mt-4 space-y-2">{attHistory.map(r=><div key={r._id} className="flex justify-between rounded-xl border border-[var(--border)] p-3 text-sm"><span><b>{r.studentName}</b> · Roll {r.roll} · {r.date}</span><b className="capitalize">{r.status}</b></div>)}</div></div>
  </section>}

  {tab==="Results"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
   <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();const payload={...result,totalMarks:Number(result.totalMarks),obtainedMarks:Number(result.obtainedMarks),gpa:Number(result.gpa)};act(editResultId?api.patch(`/api/ems/results/${editResultId}`,payload):api.post("/api/ems/results",payload),"Result saved.");setEditResultId("");setResult(emptyResult);}}><h2 className="text-xl font-black">{editResultId?"Edit":"Add"} Result</h2>
   {["studentName","roll","className","section","session","examName","totalMarks","obtainedMarks","gpa","grade","position","remarks"].map(k=><F key={k} label={k} required={["studentName","roll","className","examName"].includes(k)} value={result[k]} onChange={(e:any)=>setResult({...result,[k]:e.target.value})}/>)}
   <Sel label="Shift" value={result.shift} onChange={(e:any)=>setResult({...result,shift:e.target.value})} options={["Day","Morning"]}/>
   <label className="flex gap-2 text-sm font-bold"><input type="checkbox" checked={!!result.published} onChange={e=>setResult({...result,published:e.target.checked})}/> Published</label>
   <div className="flex gap-2"><button className={btn}>{editResultId?"Update":"Publish"} Result</button>{editResultId&&<button type="button" className={ghost} onClick={()=>{setEditResultId("");setResult(emptyResult);}}>Cancel</button>}</div></form>
   <div className={card}><h2 className="text-xl font-black">Merit List (sorted by obtained marks)</h2><div className="mt-4 space-y-2">{merit.map((r,i)=><div key={r._id} className="flex flex-wrap justify-between gap-3 rounded-2xl border border-[var(--border)] p-3"><div><b>#{i+1} {r.studentName}</b><p className="text-sm">{r.examName} · Class {r.className} · Section {r.section} · Roll {r.roll} · {r.obtainedMarks}/{r.totalMarks} · GPA {r.gpa} · {r.grade} · {r.published?"Published":"Hidden"}</p></div><div className="flex gap-2"><button className={ghost} onClick={()=>{setResult({...emptyResult,...r,totalMarks:String(r.totalMarks??""),obtainedMarks:String(r.obtainedMarks??""),gpa:String(r.gpa??"")});setEditResultId(r._id);}}>Edit</button><button className="font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/results/${r._id}`),"Result deleted.")}>Delete</button></div></div>)}{!merit.length&&<p>No results yet.</p>}</div></div>
  </section>}

  {tab==="Routine"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">{contentForm(routineForm,setRoutineForm,editRoutineId,setEditRoutineId,"routine","Routine")}{contentList(routine,setRoutineForm,setEditRoutineId,"routine","Routine")}</section>}
  {tab==="Syllabus"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">{contentForm(syllabusForm,setSyllabusForm,editSyllabusId,setEditSyllabusId,"syllabus","Syllabus")}{contentList(syllabus,setSyllabusForm,setEditSyllabusId,"syllabus","Syllabus")}</section>}

  {tab==="Services"&&<section className={card}><h2 className="text-xl font-black">Service Applications</h2><div className="mt-4 space-y-3">{services.map(s=><div key={s._id} className="rounded-2xl border border-[var(--border)] p-4"><b>{s.serviceType}</b><p className="text-sm">{s.applicantName} · {s.phone} · {s.trackingId}</p><p className="text-sm text-[var(--fg-muted)]">{s.details}</p><div className="mt-3 flex flex-wrap gap-2">{["pending","approved","completed","rejected"].map(st=><button key={st} className={ghost+" capitalize"} onClick={()=>act(api.patch(`/api/ems/services/${s._id}`,{status:st}),"Service updated.")}>{st}</button>)}{["unpaid","paid","waived"].map(st=><button key={st} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize text-amber-900" onClick={()=>act(api.patch(`/api/ems/services/${s._id}`,{paymentStatus:st}),"Payment status updated.")}>Payment: {st}</button>)}</div><p className="mt-2 text-xs font-bold">Status: {s.status} · Payment: {s.paymentStatus}</p></div>)}{!services.length&&<p>No service applications yet.</p>}</div></section>}

  {tab==="Admission Events"&&<section className="grid gap-6 lg:grid-cols-[380px_1fr]">
   <form className={card+" space-y-3"} onSubmit={e=>{e.preventDefault();act(api.post("/api/ems/admission-events",{...event,applicationFee:Number(event.applicationFee)}),"Admission event added.");}}><h2 className="text-xl font-black">Add Admission Event</h2>
   {(["title","className","session","department","endDate","applicationFee"] as const).map(k=><F key={k} label={k} type={k==="endDate"?"date":"text"} required={["title","className","session"].includes(k)} value={event[k]} onChange={(e:any)=>setEvent({...event,[k]:e.target.value})}/>)}<Sel label="Shift" value={event.shift} onChange={(e:any)=>setEvent({...event,shift:e.target.value})} options={["Day","Morning"]}/><button className={btn}>Add Event</button></form>
   <div className={card}><h2 className="text-xl font-black">Active Admission Events</h2><div className="mt-4 space-y-2">{events.map(e=><div key={e._id} className="flex justify-between rounded-2xl border border-[var(--border)] p-3"><div><b>{e.title}</b><p className="text-sm">Class {e.className} · {e.shift} · {e.session} · Fee {e.applicationFee} BDT · Ends {e.endDate}</p></div><button className="font-bold text-red-600" onClick={()=>act(api.del(`/api/ems/admission-events/${e._id}`),"Event deleted.")}>Delete</button></div>)}</div><Link className="mt-4 inline-block font-bold text-emerald-700" href="/dashboard/admin/admissions">Open admission applications</Link></div>
  </section>}

  {tab==="Payments"&&<section className={card}><h2 className="text-xl font-black">Manual Payment Status</h2><p className="mt-1 text-sm text-[var(--fg-muted)]">No online gateway is connected yet. Mark payment manually after school office confirmation. Approved + paid/waived applicants can print admit cards.</p><div className="mt-4 space-y-3">{admissions.map(a=><div key={a._id} className="rounded-2xl border border-[var(--border)] p-4"><b>{a.studentName}</b><p className="text-sm">Class {a.classApplyingFor} · {a.shift||""} · {a.session||""} · {a.trackingId||"No tracking ID"} · Fee {a.applicationFee??150} BDT · Status {a.status} · Payment {a.paymentStatus||"unpaid"}</p><div className="mt-2 flex flex-wrap gap-2">{["unpaid","pending","paid","waived"].map(st=><button key={st} className={ghost+" capitalize"} onClick={()=>act(api.patch(`/api/admissions/${a._id}`,{paymentStatus:st}),"Payment status updated.")}>{st}</button>)}</div></div>)}{!admissions.length&&<p>No admission applications yet.</p>}</div></section>}
 </div>;
}
