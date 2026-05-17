"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

type Field = {
  clinicName: string
  slug: string
  address: string
  phone: string
  clinicEmail: string
  adminName: string
  adminEmail: string
  adminPassword: string
}

export default function ProvisionPage() {
  const router = useRouter()
  const [form, setForm] = useState<Field>({
    clinicName: "", slug: "", address: "", phone: "", clinicEmail: "",
    adminName: "", adminEmail: "", adminPassword: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ clinicUrl: string; adminEmail: string } | null>(null)

  function set(field: keyof Field, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (field === "clinicName" && !form.slug) {
      const auto = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
      setForm((prev) => ({ ...prev, clinicName: value, slug: auto }))
    }
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/platform/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.clinicName,
          slug: form.slug,
          address: form.address || undefined,
          phone: form.phone || undefined,
          email: form.clinicEmail || undefined,
          adminName: form.adminName,
          adminEmail: form.adminEmail,
          adminPassword: form.adminPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Provisioning failed")
      setResult({ clinicUrl: data.loginUrl, adminEmail: form.adminEmail })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl border border-green-200 p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Clinic Provisioned</h2>
          <p className="text-sm text-slate-500">The clinic and admin account are ready.</p>

          <div className="bg-slate-50 rounded-xl p-4 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Staff Login URL</span>
              <a href={result.clinicUrl} className="font-medium text-violet-600 hover:underline">{result.clinicUrl}</a>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Admin Email</span>
              <span className="font-medium text-slate-800">{result.adminEmail}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => { setResult(null); setForm({ clinicName: "", slug: "", address: "", phone: "", clinicEmail: "", adminName: "", adminEmail: "", adminPassword: "" }) }}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition"
            >
              Provision Another
            </button>
            <button
              onClick={() => router.push("/platform/admin")}
              className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition"
            >
              Back to Clinics
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/platform/admin" className="text-xs text-slate-400 hover:text-slate-600 inline-flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          All Clinics
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 mt-2">Provision New Clinic</h1>
        <p className="text-sm text-slate-500 mt-1">Creates the clinic record and its first admin account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Clinic Details</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Clinic Name *</label>
              <input required value={form.clinicName} onChange={(e) => set("clinicName", e.target.value)}
                placeholder="Sunrise Family Clinic"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Slug * <span className="text-slate-300 normal-case font-normal tracking-normal">({"{slug}"}.clinicos.io)</span></label>
              <input required value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="sunrise"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-mono outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Clinic Email</label>
              <input type="email" value={form.clinicEmail} onChange={(e) => set("clinicEmail", e.target.value)}
                placeholder="info@sunrise.clinic"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)}
                placeholder="555-000-0000"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Address</label>
              <input value={form.address} onChange={(e) => set("address", e.target.value)}
                placeholder="123 Main St, City, State"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">First Admin Account</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Full Name *</label>
              <input required value={form.adminName} onChange={(e) => set("adminName", e.target.value)}
                placeholder="Dr. Admin Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Admin Email *</label>
              <input required type="email" value={form.adminEmail} onChange={(e) => set("adminEmail", e.target.value)}
                placeholder="admin@sunrise.clinic"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400">Temp Password *</label>
              <input required type="password" minLength={8} value={form.adminPassword} onChange={(e) => set("adminPassword", e.target.value)}
                placeholder="Min. 8 chars"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition" />
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl px-4 py-3">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 transition">
          {loading ? "Provisioning…" : "Provision Clinic"}
        </button>
      </form>
    </div>
  )
}
