"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { api, extractArray } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Mail, Phone, BookOpen, Award, User, Briefcase, 
  Sparkles, UserX, Star, Share2, CheckCircle2, MessageSquare, 
  MapPin, Clock, ShieldCheck, Copy, Download, Calendar, Users, Facebook, GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

// Safe helper for initials
function getInitials(name: string) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
}

// 🎯 Slugify
function facebookUrl(value?: string) {
  const text = (value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^(www\.)?facebook\.com\//i.test(text)) return `https://${text}`;
  return `https://www.facebook.com/${text.replace(/^@/, "")}`;
}

function slugify(text: string) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function TeacherDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [teacher, setTeacher] = useState<any>(null);
  const [relatedTeachers, setRelatedTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // ================= DATA FETCHING =================
  useEffect(() => {
    async function loadTeacher() {
      try {
        // 1. Fetch the main teacher
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
        let targetTeacher = null;

        if (isObjectId) {
          const r = await api.get<any>(`/api/teachers/${id}`);
          targetTeacher = r?.data || r;
        } 
        
        if (!targetTeacher) {
          const listRes = await api.get<any>("/api/teachers");
          const allTeachers = extractArray<any>(listRes);
          
          const matched = allTeachers.find((t) => t._id === id || (t.slug || slugify(t.name)) === decodeURIComponent(id));
          
          if (matched) {
            const detailRes = await api.get<any>(`/api/teachers/${matched._id}`);
            targetTeacher = detailRes?.data || detailRes || matched;
            
            // Find related teachers (same role or subject)
            const related = allTeachers.filter(t => 
              t._id !== matched._id && (t.role === matched.role || t.subject === matched.subject)
            ).slice(0, 3);
            setRelatedTeachers(related);
          }
        }

        if (targetTeacher) setTeacher(targetTeacher);
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }
    if (id) void loadTeacher();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Profile link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  // ================= LOADING SKELETON =================
  if (loading) {
    return (
      <div className="relative min-h-screen bg-[var(--bg)] overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/[0.06] rounded-full blur-[150px] pointer-events-none -z-10" />
        
        <div className="premium-page-shell max-w-7xl mx-auto px-4 lg:px-8 py-20 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            <Skeleton className="w-full aspect-[4/5] rounded-[2.5rem]" />
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-2xl" />
              <Skeleton className="h-16 w-full rounded-2xl" />
              <Skeleton className="h-16 w-full rounded-2xl" />
            </div>
          </div>
          <div className="lg:col-span-7 xl:col-span-8 space-y-8 pt-8">
            <Skeleton className="h-10 w-40 rounded-full" />
            <Skeleton className="h-24 w-3/4 rounded-3xl" />
            <Skeleton className="h-10 w-1/2 rounded-xl" />
            <div className="grid grid-cols-2 gap-6 pt-6">
              <Skeleton className="h-40 rounded-[2rem]" />
              <Skeleton className="h-40 rounded-[2rem]" />
            </div>
            <Skeleton className="h-64 rounded-[2rem] mt-8" />
          </div>
        </div>
      </div>
    );
  }

  // ================= NOT FOUND =================
  if (!teacher) {
    return (
      <div className="relative max-w-3xl mx-auto px-4 py-40 flex flex-col items-center justify-center text-center min-h-[70vh] bg-[var(--bg)] overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/[0.08] rounded-full blur-[100px] pointer-events-none -z-10" />
        
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <div className="relative inline-flex mb-10">
            <div className="absolute inset-0 -m-6 bg-red-500/20 rounded-full blur-3xl" />
            <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-red-500/20 to-red-500/5 ring-1 ring-red-500/30 grid place-items-center shadow-2xl">
              <div className="w-20 h-20 rounded-full bg-red-500/10 grid place-items-center">
                <UserX className="h-12 w-12 text-red-500" strokeWidth={1.5} />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">Faculty <span className="text-red-500">Not Found</span></h1>
          <p className="text-[var(--fg-muted)] text-lg mb-10 max-w-md mx-auto leading-relaxed font-medium">
            The profile you are looking for does not exist or may have been moved to a different department.
          </p>
          <Button onClick={() => router.push("/teachers")} size="lg" className="rounded-xl gradient-brand shadow-xl h-14 px-8 font-bold text-base group">
            <ArrowLeft className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform" strokeWidth={2.5} />
            Back to Faculty Directory
          </Button>
        </motion.div>
      </div>
    );
  }

  const roleLabel = teacher.role === "teacher" ? "Faculty Member" : teacher.role.replace("-", " ");

  // ================= MAIN PAGE =================
  return (
    <div className="relative min-h-screen pb-32 bg-[var(--bg)] overflow-hidden">
      
      {/* Epic Background Layers */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 -right-40 w-[800px] h-[800px] bg-brand-500/[0.06] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 -left-40 w-[600px] h-[600px] bg-amber-500/[0.04] rounded-full blur-[130px]" />
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-blue-500/[0.03] rounded-full blur-[140px]" />
      </div>

      <div className="premium-page-shell max-w-7xl mx-auto px-4 lg:px-8 pt-10 lg:pt-16">

        {/* Top Navigation & Actions */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12">
          <Link href="/teachers" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] px-5 py-3 rounded-2xl transition-all duration-300 group hover:-translate-x-1 hover:border-[var(--primary)]/30">
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" strokeWidth={2.5} />
            Back to Directory
          </Link>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={handleShare} className="flex-1 sm:flex-none h-12 rounded-xl bg-[var(--card)]/70 backdrop-blur-xl border-[var(--border)] font-bold text-xs uppercase tracking-wider">
              {copied ? <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> : <Share2 className="h-4 w-4 mr-2" />}
              {copied ? "Copied Link" : "Share Profile"}
            </Button>
            <Button variant="outline" className="flex-1 sm:flex-none h-12 rounded-xl bg-[var(--card)]/70 backdrop-blur-xl border-[var(--border)] font-bold text-xs uppercase tracking-wider hover:text-brand-500">
              <Download className="h-4 w-4 mr-2" /> Save vCard
            </Button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-10 xl:gap-16">
          
          {/* ================= LEFT COLUMN: PORTRAIT & CONTACT ================= */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} className="lg:col-span-5 xl:col-span-4 space-y-8">
            
            {/* Massive Portrait Card */}
            <div className="relative group">
              <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-br from-brand-500/20 via-transparent to-amber-500/15 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700 -z-10 pointer-events-none" />
              
              <div className="teacher-profile-hero relative aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-2xl shadow-black/[0.1]">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/[0.2] to-transparent z-20 pointer-events-none" />
                
                {teacher.image ? (
                  <Image src={teacher.image} alt={teacher.name} fill className="object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-out" unoptimized />
                ) : (
                  <div className="absolute inset-0 gradient-brand grid place-items-center text-white text-9xl font-black tracking-tighter">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent_60%)]" />
                    <span className="relative drop-shadow-2xl">{getInitials(teacher.name)}</span>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90" />
                
                {/* Floating Role Badge */}
                <div className="absolute bottom-6 left-6 right-6 flex flex-col items-center gap-3 z-10">
                  <Badge className="bg-white/20 backdrop-blur-xl text-white border border-white/30 shadow-2xl px-5 py-2 text-[11px] font-black uppercase tracking-[0.2em] ring-1 ring-inset ring-white/20 rounded-full">
                    <Star className="h-4 w-4 mr-2 text-amber-400" fill="currentColor" /> {roleLabel}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Contact Actions Grid */}
            <div className="space-y-4">
              {teacher.email && (
                <a href={`mailto:${teacher.email}`} className="relative flex items-center gap-5 p-5 rounded-2xl bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] hover:border-brand-500/50 hover:bg-[var(--card)] hover:shadow-2xl hover:shadow-brand-500/[0.1] transition-all duration-500 group overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-500/10 rounded-full blur-xl group-hover:bg-brand-500/20 transition-colors pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-xl bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500">
                    <Mail className="h-6 w-6 relative" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1">Email Address</p>
                    <p className="text-sm font-bold text-[var(--fg)] truncate group-hover:text-brand-500 transition-colors tracking-tight">{teacher.email}</p>
                  </div>
                </a>
              )}

              {teacher.phone && (
                <a href={`tel:${teacher.phone}`} className="relative flex items-center gap-5 p-5 rounded-2xl bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] hover:border-emerald-500/50 hover:bg-[var(--card)] hover:shadow-2xl hover:shadow-emerald-500/[0.1] transition-all duration-500 group overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-colors pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500 grid place-items-center shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500">
                    <Phone className="h-6 w-6 relative" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1">Direct Phone</p>
                    <p className="text-sm font-bold text-[var(--fg)] truncate group-hover:text-emerald-500 transition-colors tracking-tight">{teacher.phone}</p>
                  </div>
                </a>
              )}
            </div>

            {teacher.facebook && (
              <a href={facebookUrl(teacher.facebook)} target="_blank" rel="noreferrer" className="relative flex items-center gap-5 p-5 rounded-2xl bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] hover:border-blue-500/50 hover:bg-[var(--card)] hover:shadow-2xl transition-all duration-500 group overflow-hidden">
                <div className="relative w-14 h-14 rounded-xl bg-blue-500/10 ring-1 ring-blue-500/20 text-blue-600 grid place-items-center shrink-0 group-hover:scale-110 transition-all duration-500">
                  <Facebook className="h-6 w-6" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1">Facebook</p>
                  <p className="text-sm font-bold text-[var(--fg)] truncate group-hover:text-blue-600 transition-colors">View Facebook Profile</p>
                </div>
              </a>
            )}

            {teacher.address && (
              <div className="relative flex items-center gap-5 p-5 rounded-2xl bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] transition-all duration-500 overflow-hidden">
                <div className="relative w-14 h-14 rounded-xl bg-rose-500/10 ring-1 ring-rose-500/20 text-rose-500 grid place-items-center shrink-0">
                  <MapPin className="h-6 w-6" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-1">Address</p>
                  <p className="text-sm font-bold text-[var(--fg)] leading-relaxed">{teacher.address}</p>
                </div>
              </div>
            )}

            {/* Office Hours / Availability Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[var(--card)]/60 to-[var(--bg-soft)]/40 border border-[var(--border)] backdrop-blur-md">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-4 text-[var(--fg)]"><Clock className="h-4 w-4 text-brand-500" /> Availability</h3>
              <div className="space-y-3">
                {/* 🔧 UPDATED: Sunday to Thursday schedule */}
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-[var(--fg-muted)]">Sunday - Thursday</span>
                  <span className="text-[var(--fg)] font-bold">9:00 AM - 2:00 PM</span>
                </div>
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-[var(--fg-muted)]">Friday - Saturday</span>
                  <span className="text-red-500 font-bold">Closed</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ================= RIGHT COLUMN: DETAILS & BIO ================= */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: EASE }} className="lg:col-span-7 xl:col-span-8 pt-4">
            
            {/* Massive Header */}
            <div className="relative mb-12 border-b border-[var(--border)] pb-10">
              <div className="absolute -top-10 right-0 text-[180px] font-black leading-none text-[var(--fg)]/[0.03] select-none pointer-events-none tracking-tighter">
                01
              </div>
              
              <div className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card)]/60 backdrop-blur-md border border-brand-500/25 ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-brand-500 uppercase tracking-[0.25em] mb-6">
                <ShieldCheck className="h-4 w-4" strokeWidth={2.5} /> Verified Faculty Profile
              </div>
              
              <h1 className="relative text-5xl sm:text-6xl lg:text-7xl font-black font-display leading-[1.05] mb-4 break-words tracking-tight">
                {teacher.name}
              </h1>
              <p className="relative text-2xl sm:text-3xl text-[var(--fg-muted)] font-medium tracking-tight">
                {teacher.designation || "Senior Faculty Member"}
              </p>
            </div>

            {/* Bento Box Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
              {teacher.subject && (
                <div className="relative p-7 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] hover:border-brand-500/40 hover:shadow-2xl transition-all duration-500 group overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/10 rounded-full blur-2xl group-hover:bg-brand-500/20 transition-colors pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-2xl bg-brand-500/10 ring-1 ring-inset ring-brand-500/20 text-brand-500 grid place-items-center mb-5 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                    <BookOpen className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-2">Primary Subject</p>
                  <p className="text-xl font-bold text-[var(--fg)] tracking-tight">{teacher.subject}</p>
                </div>
              )}

              {teacher.qualification && (
                <div className="relative p-7 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] hover:border-amber-500/40 hover:shadow-2xl transition-all duration-500 group overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-2xl bg-amber-500/10 ring-1 ring-inset ring-amber-500/20 text-amber-500 grid place-items-center mb-5 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                    <Award className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-2">Qualification</p>
                  <p className="text-xl font-bold text-[var(--fg)] tracking-tight">{teacher.qualification}</p>
                </div>
              )}

              {teacher.experience && (
                <div className="relative p-7 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] hover:border-emerald-500/40 hover:shadow-2xl transition-all duration-500 group overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-2xl bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/20 text-emerald-500 grid place-items-center mb-5 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                    <Briefcase className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-2">Teaching Exp.</p>
                  <p className="text-xl font-bold text-[var(--fg)] tracking-tight">{teacher.experience}</p>
                </div>
              )}
            </div>

            {/* Biography Section */}
            {teacher.bio && (
              <div className="relative p-8 lg:p-12 rounded-[2.5rem] bg-[var(--card)]/80 backdrop-blur-2xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] overflow-hidden mb-16">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-500/60 to-transparent pointer-events-none" />
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-brand-500/[0.06] rounded-full blur-[100px] pointer-events-none" />
                
                <User className="absolute -bottom-12 -right-12 w-64 h-64 text-[var(--fg)]/[0.02] pointer-events-none rotate-12" strokeWidth={1} />

                <div className="relative flex items-center gap-5 mb-8">
                  <div className="relative w-14 h-14 rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center shrink-0">
                    <MessageSquare className="h-6 w-6 relative" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[var(--fg-muted)] mb-1">The Story</p>
                    <h2 className="text-3xl font-bold tracking-tight">
                      About {teacher.name.split(" ")[0]}
                    </h2>
                  </div>
                </div>

                <div className="relative">
                  <p className="text-base sm:text-lg text-[var(--fg-muted)] leading-[2] whitespace-pre-wrap font-medium first-letter:text-6xl first-letter:font-black first-letter:text-brand-500 first-letter:mr-3 first-letter:float-left first-letter:leading-[0.8]">
                    {teacher.bio}
                  </p>
                </div>
              </div>
            )}

            {/* Related Faculty Section */}
            {relatedTeachers.length > 0 && (
              <div>
                <h3 className="text-2xl font-black tracking-tight mb-8 flex items-center gap-3">
                  <Users className="h-6 w-6 text-brand-500" /> Other Faculty Members
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {relatedTeachers.map((rt) => (
                    <Link key={rt._id} href={`/teachers/${rt._id || rt.slug || slugify(rt.name)}`} className="group block">
                      <div className="teacher-card-premium relative p-5 rounded-[2rem] bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] hover:border-brand-500/40 hover:shadow-xl transition-all duration-300 h-full flex flex-col items-center text-center">
                        <div className="relative w-20 h-20 rounded-full overflow-hidden mb-4 ring-2 ring-[var(--border)] group-hover:ring-brand-500/50 transition-all">
                          {rt.image ? (
                            <Image src={rt.image} alt={rt.name} fill className="object-cover" unoptimized />
                          ) : (
                            <div className="w-full h-full gradient-brand text-white grid place-items-center text-xl font-black">
                              {getInitials(rt.name)}
                            </div>
                          )}
                        </div>
                        <h4 className="font-bold text-sm tracking-tight group-hover:text-brand-500 transition-colors line-clamp-1">{rt.name}</h4>
                        <p className="text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] mt-1">{rt.designation || "Faculty"}</p>
                        {rt.qualification && <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]"><GraduationCap className="h-3.5 w-3.5 shrink-0" />{rt.qualification}</p>}
                        {rt.email && <p className="mt-1.5 flex max-w-full items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{rt.email}</span></p>}
                        {rt.address && <p className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-[var(--fg-muted)]"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="line-clamp-2">{rt.address}</span></p>}
                        <span className="teacher-view-profile mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-[0.14em] text-white">View Profile</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </div>
  );
}
