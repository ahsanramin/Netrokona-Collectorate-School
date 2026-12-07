"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import Image from "next/image";
import { Landmark, Mail, Phone, Quote, Sparkles } from "lucide-react";

export type GoverningBodyMember = {
  _id?: string;
  name?: string;
  position?: string;
  image?: string | null;
  isChairman?: boolean;
  phone?: string;
  email?: string;
  message?: string;
};

function ContactLinks({ member }: { member: GoverningBodyMember }) {
  if (!member.phone && !member.email) return null;
  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-sm font-bold sm:flex-row sm:flex-wrap">
      {member.phone && (
        <a href={`tel:${member.phone}`} className="inline-flex items-center gap-2.5 break-all rounded-full border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-2.5 text-[var(--fg)] transition hover:border-emerald-500/50 hover:text-emerald-600">
          <Phone className="h-4 w-4 shrink-0 text-emerald-600" /> {member.phone}
        </a>
      )}
      {member.email && (
        <a href={`mailto:${member.email}`} className="inline-flex items-center gap-2.5 break-all rounded-full border border-amber-500/25 bg-amber-500/[0.07] px-4 py-2.5 text-[var(--fg)] transition hover:border-amber-500/50 hover:text-amber-600">
          <Mail className="h-4 w-4 shrink-0 text-amber-600" /> {member.email}
        </a>
      )}
    </div>
  );
}

export function GoverningBody({ members }: { members?: GoverningBodyMember[] }) {
  const list = (members || []).filter((m) => m?.name && !m.isChairman);
  if (!list.length) return null;

  const featured =
    list.find((m) => m.name?.trim().toLowerCase() === "munmum zahan liza") ||
    list.find((m) => m.position?.toLowerCase().includes("additional deputy commissioner")) ||
    list[0];
  const others = list.filter((m) => m !== featured);

  return (
    <>
      <section className="relative overflow-hidden px-4 py-16 sm:py-20 lg:px-8" aria-labelledby="adc-message-heading">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(18,148,122,0.15),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(201,162,39,0.17),transparent_42%)]" />
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/[0.08]">
          <div className="grid lg:grid-cols-[minmax(300px,0.85fr)_1.4fr]">
            <div className="relative min-h-[420px] overflow-hidden bg-gradient-to-br from-[#0A1628] via-[#0E7C66] to-[#C9A227] lg:min-h-[620px]">
              {featured.image ? (
                <Image
                  src={featured.image}
                  alt={featured.name || "Governing body member"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 38vw"
                  className="object-cover object-top"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full min-h-[420px] items-center justify-center font-display text-7xl font-black text-white/90">
                  {(featured.name || "N").slice(0, 1)}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-amber-600 dark:text-amber-300">
                <Landmark className="h-3.5 w-3.5" /> Message from the Governing Body
              </p>
              <h2 id="adc-message-heading" className="mt-5 font-display text-3xl font-black leading-tight text-[var(--fg)] sm:text-5xl">
                {featured.name}
              </h2>
              {featured.position && (
                <p className="mt-3 text-base font-black leading-7 text-emerald-600 dark:text-emerald-300 sm:text-lg">
                  {featured.position}
                </p>
              )}

              {featured.message && (
                <div className="relative mt-7 rounded-[1.75rem] border border-[var(--border)] bg-[var(--bg-soft)]/60 p-6 sm:p-7">
                  <Quote className="mb-3 h-7 w-7 text-amber-500" fill="currentColor" aria-hidden />
                  <div className="space-y-4 text-[15px] font-medium leading-8 text-[var(--fg-muted)] sm:text-base">
                    {featured.message.split(/\n\s*\n/).map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              )}

              <ContactLinks member={featured} />
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="relative overflow-hidden px-4 pb-16 sm:pb-20 lg:px-8" aria-labelledby="governing-body-heading">
          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-amber-600 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Governance
              </p>
              <h2 id="governing-body-heading" className="mt-4 font-display text-3xl font-black leading-tight text-[var(--fg)] sm:text-5xl">
                Governing Body
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((member, index) => (
                <article key={member._id || `${member.name}-${index}`} className="group overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)] shadow-xl shadow-black/[0.06] transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-[#0A1628] via-[#0E7C66] to-[#C9A227]">
                    {member.image ? (
                      <Image src={member.image} alt={member.name || "Governing body member"} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover object-top transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-6xl font-black text-white/90">{(member.name || "N").slice(0, 1)}</div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-black leading-tight text-[var(--fg)]">{member.name}</h3>
                    {member.position && <p className="mt-1.5 text-sm font-bold leading-6 text-[var(--fg-muted)]">{member.position}</p>}
                    <ContactLinks member={member} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
