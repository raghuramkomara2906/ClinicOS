import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { PatientService } from "@/services/PatientService"
import { NewPatientDialog } from "@/modules/patients/components/NewPatientDialog"
import Link from "next/link"

function calcAge(dob: string | null) {
  if (!dob) return null
  const diff = Date.now() - new Date(dob).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}

export default async function PatientsPage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const patientService = new PatientService(clinic.id)
  const patients = await patientService.listPatients()

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Patients</h2>
          <p className="text-sm text-slate-500 mt-1">{patients?.length ?? 0} registered</p>
        </div>
        <NewPatientDialog />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Age</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Allergies</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(patients ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/${clinicSlug}/staff/patients/${p.id}`} className="font-medium text-slate-800 hover:text-violet-700">
                    {p.full_name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{calcAge(p.date_of_birth) ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600 capitalize">{p.gender?.replace("_", " ") ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{p.phone ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{p.allergies ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
