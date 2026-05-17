import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

const STATUS_LABELS: Record<string, string> = {
  waiting:     "Waiting",
  with_nurse:  "With Nurse",
  with_doctor: "With Doctor",
  completed:   "Completed",
  cancelled:   "Cancelled",
}

const STATUS_COLORS: Record<string, string> = {
  waiting:     "bg-amber-100 text-amber-800",
  with_nurse:  "bg-blue-100 text-blue-800",
  with_doctor: "bg-violet-100 text-violet-800",
  completed:   "bg-green-100 text-green-800",
  cancelled:   "bg-slate-100 text-slate-500",
}

export default async function PatientVisitSummaryPage({
  params,
}: {
  params: Promise<{ clinicSlug: string; id: string }>
}) {
  const { clinicSlug, id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const { data: profile } = await supabase
    .from("profiles")
    .select("patient_id")
    .eq("id", user.id)
    .single()

  const { data: visit } = await supabaseAdmin
    .from("visits")
    .select("id, status, visit_date, chief_complaint, patient_id")
    .eq("id", id)
    .single()

  if (!visit || visit.patient_id !== profile?.patient_id) notFound()

  const [{ data: vitals }, { data: note }] = await Promise.all([
    supabaseAdmin
      .from("vitals")
      .select("blood_pressure_sys, blood_pressure_dia, heart_rate, temperature_c, oxygen_saturation")
      .eq("visit_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabaseAdmin
      .from("clinical_notes")
      .select("assessment, plan")
      .eq("visit_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const hasVitals = vitals && Object.values(vitals).some((v) => v !== null)

  return (
    <div className="space-y-6">
      <Link href={`/${clinicSlug}/portal`} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        My Appointments
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Visit Summary</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date(visit.visit_date).toLocaleDateString("en-US", {
              weekday: "long", year: "numeric", month: "long", day: "numeric",
            })}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[visit.status] ?? "bg-slate-100 text-slate-500"}`}>
          {STATUS_LABELS[visit.status] ?? visit.status}
        </span>
      </div>

      {visit.chief_complaint && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Reason for Visit</p>
          <p className="text-sm text-slate-700">{visit.chief_complaint}</p>
        </div>
      )}

      {hasVitals && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">Vitals Recorded</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {vitals.blood_pressure_sys && vitals.blood_pressure_dia && (
              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <p className="text-lg font-bold text-slate-800">{vitals.blood_pressure_sys}/{vitals.blood_pressure_dia}</p>
                <p className="text-xs text-slate-400 mt-0.5">Blood Pressure (mmHg)</p>
              </div>
            )}
            {vitals.heart_rate && (
              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <p className="text-lg font-bold text-slate-800">{vitals.heart_rate}</p>
                <p className="text-xs text-slate-400 mt-0.5">Heart Rate (bpm)</p>
              </div>
            )}
            {vitals.temperature_c && (
              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <p className="text-lg font-bold text-slate-800">{vitals.temperature_c}°C</p>
                <p className="text-xs text-slate-400 mt-0.5">Temperature</p>
              </div>
            )}
            {vitals.oxygen_saturation && (
              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <p className="text-lg font-bold text-slate-800">{vitals.oxygen_saturation}%</p>
                <p className="text-xs text-slate-400 mt-0.5">O₂ Saturation</p>
              </div>
            )}
          </div>
        </div>
      )}

      {note && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Visit Summary</p>
          {note.assessment && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Assessment</p>
              <p className="text-sm text-slate-700 leading-relaxed">{note.assessment}</p>
            </div>
          )}
          {note.plan && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Plan</p>
              <p className="text-sm text-slate-700 leading-relaxed">{note.plan}</p>
            </div>
          )}
        </div>
      )}

      {visit.status !== "completed" && !note && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center text-sm text-slate-400">
          Your visit summary will appear here once the doctor has completed your visit.
        </div>
      )}
    </div>
  )
}
