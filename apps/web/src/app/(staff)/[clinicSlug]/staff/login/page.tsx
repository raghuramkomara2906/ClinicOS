"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { roleHome, type Role } from "@/lib/auth/roles"

const DEMO_ACCOUNTS = [
  { email: "admin@clinic.com",     password: "Admin1234!",     role: "Admin" },
  { email: "doctor@clinic.com",    password: "Doctor1234!",    role: "Doctor" },
  { email: "nurse@clinic.com",     password: "Nurse1234!",     role: "Nurse" },
  { email: "reception@clinic.com", password: "Reception1234!", role: "Receptionist" },
]

export default function StaffLoginPage() {
  const router = useRouter()
  const params = useParams<{ clinicSlug: string }>()
  const slug = params.clinicSlug

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError || !data.user) {
      setError(authError?.message ?? "Sign in failed")
      setLoading(false)
      return
    }

    const role = data.user.app_metadata?.role as Role | undefined

    if (!role || role === "patient") {
      await supabase.auth.signOut()
      setError("This login is for clinic staff only. Patients please use the Patient Portal.")
      setLoading(false)
      return
    }

    router.push(roleHome(role, slug))
    router.refresh()
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#F0EFFE" }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12" style={{ backgroundColor: "#1E1B4B" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#7C6FE0" }}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <span className="text-white font-bold text-lg">ClinicOS</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">Clinical Management<br />System</h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-sm">Streamline patient flow, record vitals, generate AI-assisted SOAP notes, and manage your clinic — all in one place.</p>
          <div className="mt-10 space-y-4">
            {[{ icon: "👩‍⚕️", label: "Nurse Queue", desc: "Record vitals and triage patients" }, { icon: "🩺", label: "Doctor Queue", desc: "AI-assisted SOAP note generation" }, { icon: "📋", label: "Patient Records", desc: "Full visit history and demographics" }].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-white text-sm font-medium">{item.label}</p>
                  <p className="text-slate-400 text-xs">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-slate-600 text-xs">© {new Date().getFullYear()} ClinicOS</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6">
            <Link href={`/${slug}`} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              Back to site
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Staff Sign In</h1>
          <p className="text-sm text-slate-400 mb-8">
            Clinic staff only.{" "}
            <Link href={`/${slug}/portal/login`} className="font-medium text-violet-600">Patient portal →</Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            {error && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-800 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative flex justify-center"><span className="bg-[#F0EFFE] px-3 text-xs text-slate-400">Demo accounts</span></div>
            </div>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.email} type="button" onClick={() => { setEmail(acc.email); setPassword(acc.password); setError(null) }}
                  className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs bg-white border border-slate-100 hover:border-slate-200 transition group">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-500 group-hover:bg-slate-200 shrink-0">{acc.role}</span>
                  <span className="text-slate-500 flex-1 text-left">{acc.email}</span>
                  <span className="text-slate-400 font-mono">{acc.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
