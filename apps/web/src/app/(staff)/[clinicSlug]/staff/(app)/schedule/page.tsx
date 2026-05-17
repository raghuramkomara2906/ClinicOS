import { notFound, redirect } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { supabaseAdmin } from "@/lib/supabase/admin"

const STATUS_STYLE: Record<string, { label: string; cls: string }> = {
  booked:      { label: "Scheduled",  cls: "bg-blue-100 text-blue-800" },
  waiting:     { label: "Checked In", cls: "bg-amber-100 text-amber-800" },
  with_nurse:  { label: "With Nurse", cls: "bg-sky-100 text-sky-800" },
  with_doctor: { label: "With Doctor",cls: "bg-violet-100 text-violet-800" },
  completed:   { label: "Completed",  cls: "bg-green-100 text-green-800" },
  cancelled:   { label: "Cancelled",  cls: "bg-red-100 text-red-700" },
}

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

function formatDateHeader(iso: string) {
  const d = new Date(iso + "T00:00:00")
  const today = new Date().toISOString().split("T")[0]
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().split("T")[0]
  const label = iso === today ? "Today" : iso === tomorrow ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "long" })
  return `${label} · ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
}

export default async function SchedulePage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const today = new Date().toISOString().split("T")[0]

  const { data, error } = await supabaseAdmin
    .from("visits")
    .select("id, visit_date, status, chief_complaint, clinic_slots!slot_id(slot_time), patients!patient_id(full_name)")
    .eq("clinic_id", clinic.id)
    .not("slot_id", "is", null)
    .gte("visit_date", today)
    .order("visit_date", { ascending: true })

  if (error) throw new Error(error.message)

  // Group by date, sorted by slot_time within each group
  const grouped = new Map<string, typeof data>()
  for (const visit of data ?? []) {
    const key = visit.visit_date
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(visit)
  }
  for (const [, visits] of grouped) {
    visits.sort((a, b) => {
      const at = (a.clinic_slots as unknown as { slot_time: string } | null)?.slot_time ?? ""
      const bt = (b.clinic_slots as unknown as { slot_time: string } | null)?.slot_time ?? ""
      return at.localeCompare(bt)
    })
  }

  const dates = Array.from(grouped.keys())

  async function checkIn(visitId: string) {
    "use server"
    await supabaseAdmin.from("visits").update({ status: "waiting" }).eq("id", visitId)
    redirect(`/${clinicSlug}/staff/schedule`)
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Scheduled Appointments</h2>
        <p className="text-sm text-slate-500 mt-1">
          Appointments booked via the patient app · {clinic.name}
        </p>
      </div>

      {dates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <p className="text-4xl mb-4">📅</p>
          <p className="text-lg font-semibold text-slate-700">No upcoming appointments</p>
          <p className="text-sm text-slate-400 mt-1">Appointments booked by patients will appear here.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {dates.map((date) => {
            const visits = grouped.get(date)!
            return (
              <div key={date}>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                  {formatDateHeader(date)}
                  <span className="ml-2 bg-slate-100 text-slate-600 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-normal normal-case">
                    {visits.length} {visits.length === 1 ? "appointment" : "appointments"}
                  </span>
                </h3>
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Patient</th>
                        <th className="px-4 py-3">Reason</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {visits.map((v) => {
                        const slotTime = (v.clinic_slots as unknown as { slot_time: string } | null)?.slot_time
                        const patient = v.patients as unknown as { full_name: string } | null
                        const st = STATUS_STYLE[v.status] ?? STATUS_STYLE.booked
                        const canCheckIn = v.status === "booked"
                        return (
                          <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-mono text-sm font-semibold text-slate-700 whitespace-nowrap">
                              {slotTime ? formatTime(slotTime) : "—"}
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-800">
                              {patient?.full_name ?? "—"}
                            </td>
                            <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                              {v.chief_complaint ?? <span className="italic text-slate-300">Not specified</span>}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${st.cls}`}>
                                {st.label}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {canCheckIn && (
                                <form action={checkIn.bind(null, v.id)}>
                                  <button
                                    type="submit"
                                    className="rounded-lg px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition"
                                  >
                                    Check In
                                  </button>
                                </form>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
