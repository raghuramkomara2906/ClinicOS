import Link from "next/link"
import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { PatientService } from "@/services/PatientService"
import { VisitService } from "@/services/VisitService"
import { NewVisitButton } from "@/modules/visits/components/NewVisitButton"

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
  with_doctor: "bg-indigo-100 text-indigo-800",
  completed:   "bg-green-100 text-green-800",
  cancelled:   "bg-slate-100 text-slate-500",
}

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ clinicSlug: string; id: string }>
}) {
  const { clinicSlug, id } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const patientService = new PatientService(clinic.id)
  const visitService = new VisitService(clinic.id)

  const [patient, visits] = await Promise.all([
    patientService.getPatient(id),
    visitService.listVisits({ patientId: id }),
  ])

  if (!patient) notFound()

  const age = patient.date_of_birth
    ? Math.floor((Date.now() - new Date(patient.date_of_birth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : null

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between">
        <div>
          <Link
            href={`/${clinicSlug}/staff/patients`}
            className="text-xs text-slate-400 hover:text-slate-600 mb-1 inline-block"
          >
            ← Patients
          </Link>
          <h2 className="text-xl font-semibold text-slate-800">{patient.full_name}</h2>
          <p className="text-sm text-slate-500">
            {age ? `${age} years old` : "Age unknown"}
            {patient.gender ? ` · ${patient.gender}` : ""}
          </p>
        </div>
        <NewVisitButton patientId={id} patientName={patient.full_name} clinicSlug={clinicSlug} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-3">
          <h3 className="font-medium text-xs text-slate-400 uppercase tracking-wide">Demographics</h3>
          <dl className="space-y-1.5 text-sm">
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Date of Birth</dt><dd className="text-slate-800">{patient.date_of_birth ?? "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Gender</dt><dd className="text-slate-800 capitalize">{patient.gender ?? "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Language</dt><dd className="text-slate-800 uppercase">{patient.preferred_language ?? "en"}</dd></div>
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Phone</dt><dd className="text-slate-800">{patient.phone ?? "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Email</dt><dd className="text-slate-800">{patient.email ?? "—"}</dd></div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-3">
          <h3 className="font-medium text-xs text-slate-400 uppercase tracking-wide">Clinical</h3>
          <dl className="space-y-1.5 text-sm">
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Allergies</dt><dd className="text-slate-800">{patient.allergies ?? "None known"}</dd></div>
            <div className="flex gap-2"><dt className="w-36 text-slate-500">Conditions</dt><dd className="text-slate-800">{patient.chronic_conditions ?? "None"}</dd></div>
          </dl>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Visit History</h3>
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Chief Complaint</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(visits ?? []).map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{v.visit_date}</td>
                  <td className="px-4 py-3 text-slate-700">{v.chief_complaint ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[v.status] ?? "bg-slate-100 text-slate-600"}`}>
                      {STATUS_LABELS[v.status] ?? v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/${clinicSlug}/staff/doctor/visit/${v.id}`}
                      className="text-slate-500 hover:text-violet-700 text-xs underline underline-offset-2"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
              {!visits?.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400">No visits yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
