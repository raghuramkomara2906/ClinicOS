import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"
import { VitalsForm } from "@/modules/visits/components/VitalsForm"

type Patient = {
  full_name: string
  date_of_birth: string | null
  gender: string | null
  allergies: string | null
}

export default async function NurseVisitPage({
  params,
}: {
  params: Promise<{ clinicSlug: string; id: string }>
}) {
  const { clinicSlug, id } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const visitService = new VisitService(clinic.id)
  const visit = await visitService.getVisit(id)
  if (!visit) notFound()

  const patient: Patient | null = Array.isArray(visit.patients)
    ? (visit.patients[0] ?? null)
    : visit.patients as Patient | null

  const age = patient?.date_of_birth
    ? Math.floor((Date.now() - new Date(patient.date_of_birth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">Nurse Visit</h2>
        <p className="text-sm text-slate-500 mt-1">Record vitals and chief complaint</p>
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <h3 className="mb-3 font-medium text-sm text-slate-700">Patient</h3>
        <div className="grid gap-2 text-sm text-slate-700 md:grid-cols-2">
          <p><span className="font-medium text-slate-500">Name:</span> {patient?.full_name ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Age:</span> {age ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Gender:</span> {patient?.gender ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Allergies:</span> {patient?.allergies ?? "None known"}</p>
        </div>
      </section>

      <VitalsForm visitId={id} clinicSlug={clinicSlug} existingChiefComplaint={visit.chief_complaint} />
    </div>
  )
}
