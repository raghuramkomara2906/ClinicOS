import Link from "next/link"
import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"

export default async function StaffDashboardPage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const visitService = new VisitService(clinic.id)
  const all = (await visitService.getTodaysVisits()) ?? []

  const waiting    = all.filter((v) => v.status === "waiting")
  const withNurse  = all.filter((v) => v.status === "with_nurse")
  const withDoctor = all.filter((v) => v.status === "with_doctor")
  const completed  = all.filter((v) => v.status === "completed")

  const stats = [
    { label: "Waiting",     value: waiting.length,    color: "bg-amber-100  text-amber-800",  href: `/${clinicSlug}/staff/nurse/queue` },
    { label: "With Nurse",  value: withNurse.length,  color: "bg-blue-100   text-blue-800",   href: `/${clinicSlug}/staff/nurse/queue` },
    { label: "With Doctor", value: withDoctor.length, color: "bg-violet-100 text-violet-800", href: `/${clinicSlug}/staff/doctor/queue` },
    { label: "Completed",   value: completed.length,  color: "bg-green-100  text-green-800",  href: `/${clinicSlug}/staff/patients` },
  ]

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          {" · "}{clinic.name}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:shadow-slate-100 transition group">
            <p className="text-3xl font-bold text-slate-800 group-hover:text-violet-700 transition">{s.value}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.color}`}>{s.label}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">today</p>
          </Link>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { href: `/${clinicSlug}/staff/patients`,     label: "Patients",      desc: "All registered patients", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
          { href: `/${clinicSlug}/staff/nurse/queue`,  label: "Nurse Queue",   desc: `${waiting.length + withNurse.length} awaiting vitals`, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" },
          { href: `/${clinicSlug}/staff/doctor/queue`, label: "Doctor Queue",  desc: `${withDoctor.length} ready for review`, icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:shadow-slate-100 transition group">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-violet-100 transition">
              <svg className="w-5 h-5 text-slate-500 group-hover:text-violet-600" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{item.label}</p>
              <p className="text-xs text-slate-400">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {(waiting.length + withNurse.length + withDoctor.length) > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Active Today</h3>
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                <tr><th className="px-4 py-3">Patient</th><th className="px-4 py-3">Chief Complaint</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y">
                {[...waiting, ...withNurse, ...withDoctor].map((v) => {
                  const patient = Array.isArray(v.patients) ? v.patients[0] : v.patients
                  return (
                    <tr key={v.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{(patient as { full_name: string } | null)?.full_name ?? "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{v.chief_complaint ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${v.status === "waiting" ? "bg-amber-100 text-amber-800" : v.status === "with_nurse" ? "bg-blue-100 text-blue-800" : "bg-violet-100 text-violet-800"}`}>
                          {v.status === "waiting" ? "Waiting" : v.status === "with_nurse" ? "With Nurse" : "With Doctor"}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
