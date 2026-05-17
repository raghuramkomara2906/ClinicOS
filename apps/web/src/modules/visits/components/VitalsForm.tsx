"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  visitId: string
  clinicSlug: string
  existingChiefComplaint?: string | null
}

export function VitalsForm({ visitId, clinicSlug, existingChiefComplaint }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [marking, setMarking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [form, setForm] = useState({
    bloodPressureSys: "",
    bloodPressureDia: "",
    heartRate: "",
    temperatureC: "",
    oxygenSaturation: "",
    chiefComplaint: existingChiefComplaint ?? "",
  })

  function set(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await fetch("/api/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitId,
          bloodPressureSys: form.bloodPressureSys ? Number(form.bloodPressureSys) : undefined,
          bloodPressureDia: form.bloodPressureDia ? Number(form.bloodPressureDia) : undefined,
          heartRate: form.heartRate ? Number(form.heartRate) : undefined,
          temperatureC: form.temperatureC ? Number(form.temperatureC) : undefined,
          oxygenSaturation: form.oxygenSaturation ? Number(form.oxygenSaturation) : undefined,
          chiefComplaint: form.chiefComplaint || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to save vitals")
      setSuccess("Vitals saved.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  async function handleMarkReady() {
    setMarking(true)
    setError(null)
    try {
      const res = await fetch(`/api/visits/${visitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "with_doctor" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to update visit status")
      router.push(`/${clinicSlug}/staff/nurse/queue`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setMarking(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-white p-4 space-y-4">
        <h3 className="font-medium">Vitals</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">Systolic BP (mmHg)</label>
            <input type="number" value={form.bloodPressureSys} onChange={(e) => set("bloodPressureSys", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. 120" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">Diastolic BP (mmHg)</label>
            <input type="number" value={form.bloodPressureDia} onChange={(e) => set("bloodPressureDia", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. 80" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">Heart Rate (bpm)</label>
            <input type="number" value={form.heartRate} onChange={(e) => set("heartRate", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. 72" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">Temperature (°C)</label>
            <input type="number" step="0.1" value={form.temperatureC} onChange={(e) => set("temperatureC", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. 37.0" />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">O₂ Saturation (%)</label>
            <input type="number" value={form.oxygenSaturation} onChange={(e) => set("oxygenSaturation", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="e.g. 98" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium text-slate-500">Chief Complaint</label>
          <textarea value={form.chiefComplaint} onChange={(e) => set("chiefComplaint", e.target.value)} className="min-h-[80px] w-full rounded-md border p-3 text-sm" placeholder="Patient's main reason for visit..." />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}
        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">
            {saving ? "Saving..." : "Save Vitals"}
          </button>
          <button onClick={handleMarkReady} disabled={marking} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 hover:bg-slate-50 disabled:opacity-50">
            {marking ? "Updating..." : "Mark Ready for Doctor →"}
          </button>
        </div>
      </section>
    </div>
  )
}
