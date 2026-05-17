"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  visitId: string
  clinicSlug: string
  isCompleted: boolean
}

export function CompleteVisitButton({ visitId, clinicSlug, isCompleted }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleComplete() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/visits/${visitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to complete visit")
      router.push(`/${clinicSlug}/staff/doctor/queue`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  if (isCompleted) {
    return (
      <span className="rounded-xl bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
        Visit Completed
      </span>
    )
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleComplete}
        disabled={loading}
        className="rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Completing..." : "Complete Visit"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
