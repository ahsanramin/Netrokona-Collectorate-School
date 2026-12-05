import { Crown, Facebook, Github, GraduationCap, Mail, MessageCircle, Phone, Users } from "lucide-react";
const founders=[
 {name:"Ahsan Labib Ramin",role:"Main Founder & Developer",image:"https://i.ibb.co/S4Q46kFP/b97c00b49bae.jpg",email:"ahsanramin25@gmail.com",phone:"+880 1791-709212",whatsapp:"https://wa.me/8801791709212",facebook:"https://www.facebook.com/ahsanlabibramin",github:"https://github.com/ahsanramin"},
 {name:"Arafat Hasan",role:"Co-Founder",image:"https://i.ibb.co/1t6Pr1Xf/939c28a0549e.jpg",email:"arafat.arafat20112011@gmail.com",phone:"+880 1796-116725",whatsapp:"https://wa.me/8801796116725",facebook:"https://www.facebook.com/Arafata200",github:""},
];
export function MeetDeveloper(){
 return <section id="developer" className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
  <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071a2c] via-[#0a2e35] to-[#0e7c66] p-6 text-white shadow-2xl sm:p-10 lg:p-14">
   <div className="text-center">
    <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[.22em] text-amber-200"><Users className="h-4 w-4"/> Meet the Founders</p>
    <h2 className="mt-5 text-4xl font-black text-white sm:text-5xl">The Founders Behind This Website</h2>
    <p className="mx-auto mt-4 max-w-3xl leading-8 text-white/80">This premium school website was founded to make school information and online services easier for students, guardians, teachers, and visitors.</p>
   </div>
   <div className="mt-10 mx-auto grid max-w-4xl gap-6">
    {founders.map((f,i)=><article key={f.name} className="overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/10">
      <div className="grid sm:grid-cols-[220px_1fr]">
       <img src={f.image} alt={f.name} className="h-72 w-full object-cover object-top sm:h-full" loading="lazy"/>
       <div className="p-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-950">{i===0&&<Crown className="h-3.5 w-3.5"/>}{f.role}</p>
        <h3 className="mt-4 text-3xl font-black text-white">{f.name}</h3>
        <p className="mt-3 flex items-center gap-2 text-sm font-bold text-emerald-100"><GraduationCap className="h-5 w-5 shrink-0 text-amber-200"/> Studying at Netrokona Collectorate School, Netrokona</p>
        <div className="mt-6 grid gap-2 text-sm">
         <a className="flex items-center gap-2 break-all rounded-xl bg-white/10 p-3 font-bold hover:bg-white/20" href={`mailto:${f.email}`}><Mail className="h-4 w-4 shrink-0"/>{f.email}</a>
         <a className="flex items-center gap-2 rounded-xl bg-white/10 p-3 font-bold hover:bg-white/20" href={f.whatsapp} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4 shrink-0"/> WhatsApp: {f.phone}</a>
         <a className="flex items-center gap-2 rounded-xl bg-white/10 p-3 font-bold hover:bg-white/20" href={`tel:${f.phone.replace(/[^+\d]/g,"")}`}><Phone className="h-4 w-4 shrink-0"/> Call: {f.phone}</a>
         <a className="flex items-center gap-2 rounded-xl bg-white/10 p-3 font-bold hover:bg-white/20" href={f.facebook} target="_blank" rel="noreferrer"><Facebook className="h-4 w-4 shrink-0"/> Facebook Profile</a>
         {f.github&&<a className="flex items-center gap-2 rounded-xl bg-white/10 p-3 font-bold hover:bg-white/20" href={f.github} target="_blank" rel="noreferrer"><Github className="h-4 w-4 shrink-0"/> github.com/ahsanramin</a>}
        </div>
       </div>
      </div>
     </article>)}
   </div>
  </div>
 </section>
}
