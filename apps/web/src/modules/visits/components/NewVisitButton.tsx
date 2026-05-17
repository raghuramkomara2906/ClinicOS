"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  patientId: string
  patientName: string
  clinicSlug: string
}

export function NewVisitButton({ patientId, patientName, clinicSlug }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate() {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to create visit")
      router.push(`/${clinicSlug}/staff/nurse/visit/${data.visit.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setSaving(false)
    }
  }

  return (
    <div className="space-y-1">
      <button
        onClick={handleCreate}
        disabled={saving}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {saving ? "Creating…" : `+ New Visit for ${patientName}`}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
