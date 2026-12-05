import { Code2, Facebook, Github, GraduationCap, Mail, MessageCircle, Phone } from "lucide-react";
export function MeetDeveloper(){
 const links=[
  {label:"Email",value:"ahsanramin25@gmail.com",href:"mailto:ahsanramin25@gmail.com",icon:Mail},
  {label:"Phone / WhatsApp",value:"01791-709212",href:"https://wa.me/8801791709212",icon:MessageCircle},
  {label:"Facebook",value:"Ahsan Labib Ramin",href:"https://www.facebook.com/ahsanlabibramin",icon:Facebook},
  {label:"GitHub",value:"github.com/ahsanramin",href:"https://github.com/ahsanramin",icon:Github},
 ];
 return <section id="developer" className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
  <div className="overflow-hidden rounded-[2rem] border border-emerald-900/10 bg-gradient-to-br from-[#071a2c] via-[#0a2e35] to-[#0e7c66] text-white shadow-2xl">
   <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[340px_1fr] lg:p-14">
    <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-[1.75rem] border-4 border-white/20 bg-white shadow-2xl">
      <img src="https://i.ibb.co/S4Q46kFP/b97c00b49bae.jpg" alt="Ahsan Labib Ramin" className="aspect-[4/5] w-full object-cover object-top" loading="lazy" />
    </div>
    <div>
      <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[.22em] text-amber-200"><Code2 className="h-4 w-4"/> Meet the Developer</p>
      <h2 className="mt-5 text-4xl font-black sm:text-5xl">Ahsan Labib Ramin</h2>
      <p className="mt-3 text-lg font-bold text-emerald-100">Developer of the Netrokona Collectorate School Website</p>
      <p className="mt-5 max-w-3xl leading-8 text-white/80">I designed and developed this premium school website to make school information, notices, faculty profiles, admissions, gallery, events, and online services easier for students, guardians, teachers, and visitors.</p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 font-bold"><GraduationCap className="h-5 w-5 text-amber-200"/> Studying at Netrokona Collectorate School, Netrokona</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
       {links.map(({label,value,href,icon:Icon})=><a key={label} href={href} target={href.startsWith("http")?"_blank":undefined} rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 transition hover:bg-white/20"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-emerald-800"><Icon className="h-5 w-5"/></span><span className="min-w-0"><span className="block text-xs font-black uppercase tracking-wider text-white/60">{label}</span><span className="block truncate font-bold">{value}</span></span></a>)}
      </div>
      <a href="tel:+8801791709212" className="mt-5 inline-flex items-center gap-2 font-bold text-amber-200"><Phone className="h-4 w-4"/> Call: +880 1791-709212</a>
    </div>
   </div>
  </div>
 </section>
}
