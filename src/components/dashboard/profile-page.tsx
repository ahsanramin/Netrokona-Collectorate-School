"use client";

/* Aurum Prime X dashboard profile — premium navy, emerald, gold and cream design. */

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
  BadgeCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  User,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/hooks/use-session";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { initials } from "@/lib/utils";

type ProfileForm = {
  name: string;
  phone: string;
  address: string;
  image: string;
};

const emptyForm: ProfileForm = { name: "", phone: "", address: "", image: "" };

function formatDate(value?: string | Date | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function DashboardProfilePage({ audience }: { audience: "admin" | "member" }) {
  const { user, loading, refetch } = useAuth();
  const reduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [initialForm, setInitialForm] = useState<ProfileForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });

  useEffect(() => {
    if (!user) return;
    const next = {
      name: user.name || "",
      phone: user.phone || "",
      address: user.address || "",
      image: user.image || "",
    };
    setForm(next);
    setInitialForm(next);
  }, [user?.id, user?.name, user?.phone, user?.address, user?.image]);

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialForm),
    [form, initialForm]
  );

  const completion = useMemo(() => {
    const values = [form.name, user?.email, form.phone, form.address, form.image];
    return Math.round((values.filter((value) => value?.trim()).length / values.length) * 100);
  }, [form, user?.email]);

  async function handlePhoto(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = audience === "admin" ? await api.upload(file) : await api.uploadPublic(file);
      setForm((current) => ({ ...current, image: uploaded.url }));
      toast.success("Profile photo uploaded. Save your profile to apply it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile photo upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    const name = form.name.trim();
    if (name.length < 2) return toast.error("Please enter your full name.");
    if (form.phone.trim() && !/^[+\d][\d\s()-]{6,24}$/.test(form.phone.trim())) {
      return toast.error("Please enter a valid phone number.");
    }

    setSaving(true);
    try {
      const result = await authClient.updateUser({
        name,
        image: form.image || null,
        phone: form.phone.trim(),
        address: form.address.trim(),
      } as never);
      if (result.error) throw new Error(result.error.message || "Profile update failed.");
      const saved = { ...form, name, phone: form.phone.trim(), address: form.address.trim() };
      setForm(saved);
      setInitialForm(saved);
      await refetch();
      toast.success("Your profile has been updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePassword(event: React.FormEvent) {
    event.preventDefault();
    if (!passwords.current) return toast.error("Enter your current password.");
    if (passwords.next.length < 8) return toast.error("New password must be at least 8 characters.");
    if (passwords.next !== passwords.confirm) return toast.error("New passwords do not match.");

    setChangingPassword(true);
    try {
      const result = await authClient.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
        revokeOtherSessions: true,
      });
      if (result.error) throw new Error(result.error.message || "Password change failed.");
      setPasswords({ current: "", next: "", confirm: "" });
      toast.success("Password changed. Other sessions have been signed out.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Password change failed.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="premium-page-shell mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-bold text-[var(--fg-muted)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (!user) return null;

  const roleLabel = audience === "admin" ? "Administrator" : "Member";

  return (
    <main className="premium-page-shell mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#071a2c] via-[#0b3550] to-[#065f46] p-6 text-white shadow-2xl shadow-emerald-950/20 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[2rem] border-2 border-amber-200/70 bg-white/10 shadow-2xl">
            {form.image ? (
              <img src={form.image} alt={form.name || user.name} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500 to-amber-500 text-4xl font-black">
                {initials(form.name || user.name)}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white backdrop-blur transition hover:bg-black/75 disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
              {uploading ? "Uploading" : "Photo"}
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-amber-200">
              Netrokona Collectorate School
            </p>
            <h1 className="mt-2 truncate font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              {form.name || user.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-bold ring-1 ring-white/15">
                <ShieldCheck className="h-4 w-4 text-amber-200" /> {roleLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4" /> {user.email}
              </span>
            </p>
          </div>

          <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur sm:w-44">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/65">Profile complete</p>
            <p className="mt-1 text-3xl font-black">{completion}%</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300"
                animate={{ width: `${completion}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.6 }}
              />
            </div>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => handlePhoto(event.target.files?.[0])}
        />
      </motion.header>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <Card variant="glass" className="p-5 sm:p-7">
          <div className="mb-6 flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-black tracking-tight text-[var(--fg)]">Personal information</h2>
              <p className="mt-1 text-sm text-[var(--fg-muted)]">Update the details shown across your dashboard account.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label htmlFor="profile-name" className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">Full name</label>
              <Input id="profile-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} leftIcon={<User />} placeholder="Your full name" autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="profile-email" className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">Email address</label>
              <Input id="profile-email" value={user.email} leftIcon={<Mail />} disabled helperText="Email is used for sign-in and cannot be changed here." />
            </div>
            <div>
              <label htmlFor="profile-phone" className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">Phone number</label>
              <Input id="profile-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} leftIcon={<Phone />} placeholder="+880 1XXX-XXXXXX" autoComplete="tel" />
            </div>
            <div>
              <label htmlFor="profile-address" className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">Address</label>
              <textarea
                id="profile-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                rows={3}
                placeholder="Village / Area, Upazila, District"
                autoComplete="street-address"
                className="w-full resize-none rounded-xl border-2 border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 text-sm font-medium text-[var(--fg)] outline-none transition placeholder:text-[var(--fg-muted)] focus:border-[var(--primary)]/60 focus:bg-[var(--card)] focus:ring-4 focus:ring-[var(--primary)]/10"
              />
              <p className="mt-1.5 flex items-center gap-1 px-1 text-xs text-[var(--fg-muted)]"><MapPin className="h-3.5 w-3.5" /> Your address stays on your account profile.</p>
            </div>

            {form.image && (
              <Button type="button" variant="outline" onClick={() => setForm({ ...form, image: "" })}>
                <Trash2 className="h-4 w-4" /> Remove profile photo
              </Button>
            )}

            <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
              <Button type="submit" loading={saving} disabled={!dirty || uploading}>
                <Save className="h-4 w-4" /> Save profile
              </Button>
              <Button type="button" variant="secondary" disabled={!dirty || saving} onClick={() => setForm(initialForm)}>
                <RotateCcw className="h-4 w-4" /> Reset changes
              </Button>
              {dirty && <span className="self-center text-xs font-bold text-amber-600">You have unsaved changes.</span>}
            </div>
          </form>
        </Card>

        <div className="space-y-6">
          <Card variant="glass" className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-black text-[var(--fg)]">
              <BadgeCheck className="h-5 w-5 text-[var(--primary)]" /> Account details
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4"><dt className="text-[var(--fg-muted)]">Account type</dt><dd className="font-black text-[var(--fg)]">{roleLabel}</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="text-[var(--fg-muted)]">Email status</dt><dd className="inline-flex items-center gap-1 font-black text-emerald-600"><CheckCircle2 className="h-4 w-4" /> {user.emailVerified ? "Verified" : "Active"}</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><CalendarDays className="h-4 w-4" /> Member since</dt><dd className="text-right font-bold text-[var(--fg)]">{formatDate(user.createdAt)}</dd></div>
            </dl>
          </Card>

          <Card variant="glass" className="p-5 sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500/10 text-amber-600"><KeyRound className="h-5 w-5" /></span>
              <div>
                <h2 className="text-lg font-black text-[var(--fg)]">Change password</h2>
                <p className="mt-1 text-sm text-[var(--fg-muted)]">For email-and-password accounts. Google-only accounts can keep using Google sign-in.</p>
              </div>
            </div>
            <form onSubmit={handlePassword} className="space-y-4">
              <Input type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} leftIcon={<Lock />} placeholder="Current password" autoComplete="current-password" />
              <Input type="password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} leftIcon={<KeyRound />} placeholder="New password (minimum 8 characters)" autoComplete="new-password" />
              <Input type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} leftIcon={<ShieldCheck />} placeholder="Confirm new password" autoComplete="new-password" />
              <Button type="submit" variant="secondary" loading={changingPassword} className="w-full">
                <Lock className="h-4 w-4" /> Change password
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </main>
  );
}
