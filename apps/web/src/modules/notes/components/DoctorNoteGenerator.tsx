"use client"

import { useState } from "react"

type GeneratedNote = {
  subjective: string
  objective: string
  assessment: string
  plan: string
  fullNote: string
}

type Props = {
  visitId: string
  patientContext?: { fullName: string | null; age: number | null; allergies: string | null; chronicConditions: string | null }
  vitalsContext?: { temperatureC: number | null; heartRate: number | null; bloodPressureSys: number | null; bloodPressureDia: number | null; oxygenSaturation: number | null; chiefComplaint: string | null }
}

export function DoctorNoteGenerator({ visitId, patientContext, vitalsContext }: Props) {
  const [rawInput, setRawInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [note, setNote] = useState<GeneratedNote | null>(null)

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await fetch("/api/notes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawInput, vitals: vitalsContext ?? undefined, patientContext: patientContext ?? undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to generate note")
      setNote(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    if (!note) return
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await fetch("/api/notes/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitId, authoredBy: null, rawInput, subjective: note.subjective, objective: note.objective, assessment: note.assessment, plan: note.plan, fullNote: note.fullNote }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to save note")
      setSuccess("Note saved successfully.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-white p-4">
        <h3 className="mb-3 text-base font-semibold">Doctor Input</h3>
        <textarea value={rawInput} onChange={(e) => setRawInput(e.target.value)} className="min-h-[180px] w-full rounded-md border p-3 text-sm" placeholder="Enter short clinical input..." />
        <div className="mt-3 flex gap-3">
          <button onClick={handleGenerate} disabled={loading || rawInput.trim().length < 5} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50">
            {loading ? "Generating..." : "Generate Note"}
          </button>
          <button onClick={handleSave} disabled={saving || !note} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? "Saving..." : "Save Note"}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-3 text-sm text-green-600">{success}</p>}
      </section>

      <section className="rounded-xl border bg-white p-4">
        <h3 className="mb-4 text-base font-semibold">Generated Note</h3>
        {!note ? (
          <p className="text-sm text-slate-500">Generated SOAP note will appear here.</p>
        ) : (
          <div className="space-y-4">
            {(["subjective", "objective", "assessment", "plan"] as const).map((section) => (
              <div key={section}>
                <h4 className="text-sm font-semibold capitalize">{section}</h4>
                <p className="mt-1 text-sm text-slate-700">{note[section]}</p>
              </div>
            ))}
            <div className="border-t pt-2">
              <h4 className="text-sm font-semibold">Full Note</h4>
              <pre className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-sm text-slate-700">{note.fullNote}</pre>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
