import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"
import { DoctorNoteGenerator } from "@/modules/notes/components/DoctorNoteGenerator"
import { CompleteVisitButton } from "@/modules/visits/components/CompleteVisitButton"

type Patient = {
  full_name: string
  date_of_birth: string | null
  gender: string | null
  allergies: string | null
  chronic_conditions: string | null
}

export default async function DoctorVisitPage({
  params,
}: {
  params: Promise<{ clinicSlug: string; id: string }>
}) {
  const { clinicSlug, id } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const visitService = new VisitService(clinic.id)
  const [visit, vitals] = await Promise.all([
    visitService.getVisit(id),
    visitService.getLatestVitals(id),
  ])

  if (!visit) notFound()

  const patient: Patient | null = Array.isArray(visit.patients)
    ? (visit.patients[0] ?? null)
    : visit.patients as Patient | null

  const age = patient?.date_of_birth
    ? Math.floor((Date.now() - new Date(patient.date_of_birth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : null

  const chiefComplaint = vitals?.chief_complaint ?? visit.chief_complaint

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Doctor Visit</h2>
          <p className="text-sm text-slate-500 mt-1">Visit ID: {id}</p>
        </div>
        <CompleteVisitButton visitId={id} clinicSlug={clinicSlug} isCompleted={visit.status === "completed"} />
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <h3 className="mb-3 font-medium text-sm text-slate-700">Patient &amp; Vitals</h3>
        <div className="grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          <p><span className="font-medium text-slate-500">Patient:</span> {patient?.full_name ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Age:</span> {age ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Gender:</span> {patient?.gender ?? "—"}</p>
          <p><span className="font-medium text-slate-500">Allergies:</span> {patient?.allergies ?? "None known"}</p>
          <p><span className="font-medium text-slate-500">Conditions:</span> {patient?.chronic_conditions ?? "None"}</p>
          {vitals?.temperature_c && <p><span className="font-medium text-slate-500">Temperature:</span> {vitals.temperature_c} °C</p>}
          {vitals?.heart_rate && <p><span className="font-medium text-slate-500">Heart Rate:</span> {vitals.heart_rate} bpm</p>}
          {vitals?.blood_pressure_sys && vitals?.blood_pressure_dia && (
            <p><span className="font-medium text-slate-500">BP:</span> {vitals.blood_pressure_sys}/{vitals.blood_pressure_dia} mmHg</p>
          )}
          {vitals?.oxygen_saturation && <p><span className="font-medium text-slate-500">O₂ Sat:</span> {vitals.oxygen_saturation}%</p>}
          {chiefComplaint && (
            <p className="md:col-span-2"><span className="font-medium text-slate-500">Chief Complaint:</span> {chiefComplaint}</p>
          )}
        </div>
      </section>

      <DoctorNoteGenerator
        visitId={id}
        patientContext={{
          fullName: patient?.full_name ?? null,
          age: age ?? null,
          allergies: patient?.allergies ?? null,
          chronicConditions: patient?.chronic_conditions ?? null,
        }}
        vitalsContext={{
          temperatureC: vitals?.temperature_c ?? null,
          heartRate: vitals?.heart_rate ?? null,
          bloodPressureSys: vitals?.blood_pressure_sys ?? null,
          bloodPressureDia: vitals?.blood_pressure_dia ?? null,
          oxygenSaturation: vitals?.oxygen_saturation ?? null,
          chiefComplaint: chiefComplaint ?? null,
        }}
      />
    </div>
  )
}
