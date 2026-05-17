"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

export default function PatientSignupPage() {
  const params = useParams<{ clinicSlug: string }>()
  const slug = params.clinicSlug
  const router = useRouter()

  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirmPassword: "",
    dateOfBirth: "", phone: "", gender: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email, password: form.password, fullName: form.fullName,
          clinicSlug: slug,
          dateOfBirth: form.dateOfBirth || undefined,
          phone: form.phone || undefined,
          gender: form.gender || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Signup failed")

      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      if (signInError) throw signInError

      router.push(`/${slug}/portal`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ backgroundColor: "#F0EFFE" }}>
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link href={`/${slug}`} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to site
          </Link>
          <Link href={`/${slug}/portal/login`} style={{ color: "#7C6FE0" }} className="text-xs font-medium">
            Already have an account? Sign in
          </Link>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#7C6FE0" }}>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <p className="text-base font-bold text-slate-800">Patient Portal</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-white/60 p-8">
          <h1 className="text-xl font-bold text-slate-800 mb-1">Create account</h1>
          <p className="text-sm text-slate-400 mb-6">Patient portal registration.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Full Name *</label>
              <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Jane Smith"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Email *</label>
              <input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Password *</label>
                <input required type="password" minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min. 8 chars"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Confirm *</label>
                <input required type="password" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} placeholder="Repeat"
                  className={`w-full rounded-xl border bg-slate-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-100 transition ${
                    form.confirmPassword && form.password !== form.confirmPassword ? "border-red-300" : "border-slate-200 focus:border-violet-400"
                  }`} />
              </div>
            </div>

            <div className="pt-1">
              <p className="text-xs text-slate-400 mb-3 font-medium">Optional details</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Date of Birth</label>
                  <input type="date" value={form.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Phone</label>
                  <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="555-000-0000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
                </div>
              </div>
              <div className="space-y-1.5 mt-3">
                <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Gender</label>
                <select value={form.gender} onChange={(e) => set("gender", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition">
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {error && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <button type="submit"
              disabled={loading || (form.confirmPassword.length > 0 && form.password !== form.confirmPassword)}
              className="w-full rounded-xl py-2.5 text-sm font-semibold text-white transition disabled:opacity-60"
              style={{ backgroundColor: "#7C6FE0" }}>
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
