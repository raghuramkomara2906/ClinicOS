"use client"

import { useState, useEffect } from "react"
import { BookAppointmentDialog } from "./BookAppointmentDialog"

type Appointment = {
  id: string
  visit_date: string
  status: string
  chief_complaint: string | null
}

const STATUS_STYLES: Record<string, string> = {
  waiting:     "bg-amber-50 text-amber-700 border border-amber-200",
  with_nurse:  "bg-blue-50 text-blue-700 border border-blue-200",
  with_doctor: "bg-violet-50 text-violet-700 border border-violet-200",
  completed:   "bg-green-50 text-green-700 border border-green-200",
  cancelled:   "bg-slate-100 text-slate-500 border border-slate-200",
}

const STATUS_LABELS: Record<string, string> = {
  waiting:     "Waiting",
  with_nurse:  "With Nurse",
  with_doctor: "With Doctor",
  completed:   "Completed",
  cancelled:   "Cancelled",
}

const STATUS_ICONS: Record<string, string> = {
  waiting:     "🕐",
  with_nurse:  "🩺",
  with_doctor: "👨‍⚕️",
  completed:   "✅",
  cancelled:   "✕",
}

export function BookButton({ clinicSlug }: { clinicSlug: string }) {
  const [showBook, setShowBook] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowBook(true)}
        className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
        style={{ backgroundColor: "#1565C0" }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Make an Appointment
      </button>
      {showBook && (
        <BookAppointmentDialog
          clinicSlug={clinicSlug}
          onClose={() => setShowBook(false)}
          onBooked={() => setShowBook(false)}
        />
      )}
    </>
  )
}

export function AppointmentList({ clinicSlug }: { clinicSlug: string }) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [showBook, setShowBook] = useState(false)

  async function fetchAppointments() {
    setLoading(true)
    try {
      const res = await fetch("/api/appointments")
      const data = await res.json()
      setAppointments(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAppointments() }, [])

  const upcoming = appointments.filter((a) => ["waiting", "with_nurse", "with_doctor"].includes(a.status))
  const past = appointments.filter((a) => ["completed", "cancelled"].includes(a.status))

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">My Appointments</h2>
          <p className="text-sm text-slate-500 mt-1">{appointments.length} total · {upcoming.length} upcoming</p>
        </div>
        <button
          onClick={() => setShowBook(true)}
          className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white shadow-sm hover:shadow-md transition-all"
          style={{ backgroundColor: "#1565C0" }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Book Appointment
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Upcoming</h3>
            {upcoming.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-slate-600">No upcoming appointments</p>
                <p className="text-xs text-slate-400 mt-1">Book your first appointment to get started</p>
                <button
                  onClick={() => setShowBook(true)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold rounded-full px-5 py-2 text-white"
                  style={{ backgroundColor: "#1565C0" }}
                >
                  Make an Appointment
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map((a) => <AppointmentCard key={a.id} appointment={a} clinicSlug={clinicSlug} />)}
              </div>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Past Visits</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {past.map((a) => <AppointmentCard key={a.id} appointment={a} clinicSlug={clinicSlug} />)}
              </div>
            </div>
          )}
        </>
      )}

      {showBook && (
        <BookAppointmentDialog
          clinicSlug={clinicSlug}
          onClose={() => setShowBook(false)}
          onBooked={() => { setShowBook(false); fetchAppointments() }}
        />
      )}
    </div>
  )
}

function AppointmentCard({ appointment: a, clinicSlug }: { appointment: Appointment; clinicSlug: string }) {
  const isActive = ["waiting", "with_nurse", "with_doctor"].includes(a.status)
  const date = new Date(a.visit_date)

  return (
    <a
      href={`/${clinicSlug}/portal/visits/${a.id}`}
      className="group relative rounded-2xl bg-white border border-slate-100 p-5 flex flex-col gap-3 hover:shadow-lg hover:border-blue-200 transition-all duration-200 overflow-hidden"
    >
      {isActive && (
        <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: "#1565C0" }} />
      )}

      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ backgroundColor: isActive ? "#e8f0fb" : "#f8f9fa" }}>
          {STATUS_ICONS[a.status] ?? "📋"}
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[a.status] ?? "bg-slate-100 text-slate-500"}`}>
          {STATUS_LABELS[a.status] ?? a.status}
        </span>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-2">
          {a.chief_complaint ?? "General Appointment"}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          {date.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
        <span className="text-xs text-slate-400">View details</span>
        <svg className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </a>
  )
}
