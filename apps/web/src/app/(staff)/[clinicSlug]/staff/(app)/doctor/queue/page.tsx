import Link from "next/link"
import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"

function calcAge(dob: string | null) {
  if (!dob) return null
  return Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
}

export default async function DoctorQueuePage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const visitService = new VisitService(clinic.id)
  const visits = (await visitService.listVisits({ status: "with_doctor" })) ?? []

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Doctor Queue</h2>
        <p className="text-sm text-slate-500 mt-1">{visits.length} patient{visits.length !== 1 ? "s" : ""} ready</p>
      </div>

      {visits.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-sm text-slate-400">
          No patients ready for the doctor right now.
        </div>
      ) : (
        <div className="space-y-2">
          {visits.map((v) => {
            const patient = Array.isArray(v.patients) ? v.patients[0] : v.patients
            const p = patient as { full_name: string; date_of_birth: string | null; chronic_conditions: string | null } | null
            return (
              <Link
                key={v.id}
                href={`/${clinicSlug}/staff/doctor/visit/${v.id}`}
                className="flex items-center justify-between bg-white rounded-2xl border border-slate-100 p-4 hover:shadow-md hover:shadow-slate-100 transition group"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800 group-hover:text-violet-700 transition">{p?.full_name ?? "—"}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {p?.date_of_birth ? `${calcAge(p.date_of_birth)} yrs` : "Age unknown"} · {v.chief_complaint ?? "No complaint"}
                  </p>
                  {p?.chronic_conditions && (
                    <p className="text-xs text-amber-600 mt-0.5">⚠ {p.chronic_conditions}</p>
                  )}
                </div>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-medium bg-violet-100 text-violet-800">With Doctor</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
