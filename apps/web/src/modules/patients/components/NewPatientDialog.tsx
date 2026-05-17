"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export function NewPatientDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ fullName: "", dateOfBirth: "", gender: "", phone: "", email: "", allergies: "", chronicConditions: "" })

  function set(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: form.fullName, dateOfBirth: form.dateOfBirth || undefined, gender: form.gender || undefined, phone: form.phone || undefined, email: form.email || undefined, allergies: form.allergies || undefined, chronicConditions: form.chronicConditions || undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to create patient")
      setOpen(false)
      setForm({ fullName: "", dateOfBirth: "", gender: "", phone: "", email: "", allergies: "", chronicConditions: "" })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">
        + New Patient
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h3 className="mb-4 text-lg font-semibold">New Patient</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2 space-y-1">
              <label className="block text-xs font-medium text-slate-500">Full Name *</label>
              <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Jane Smith" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Date of Birth</label>
              <input type="date" value={form.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Gender</label>
              <select value={form.gender} onChange={(e) => set("gender", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm">
                <option value="">Select…</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Phone</label>
              <input value={form.phone} onChange={(e) => set("phone", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="555-000-0000" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Email</label>
              <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="jane@example.com" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Allergies</label>
              <input value={form.allergies} onChange={(e) => set("allergies", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Penicillin, Sulfa…" />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">Chronic Conditions</label>
              <input value={form.chronicConditions} onChange={(e) => set("chronicConditions", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Hypertension, Diabetes…" />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-md border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">{saving ? "Saving…" : "Create Patient"}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
