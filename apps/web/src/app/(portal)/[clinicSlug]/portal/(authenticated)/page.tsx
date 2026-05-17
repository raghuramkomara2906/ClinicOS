import { TenantService } from "@/services/TenantService"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppointmentList, BookButton } from "@/modules/patients/components/portal/AppointmentList"

export default async function PortalHomePage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user
    ? await supabase.from("profiles").select("full_name").eq("id", user.id).single()
    : { data: null }

  const firstName = profile?.full_name?.split(" ")[0] ?? "there"

  return (
    <>
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #e8f0fb 0%, #f0f7ff 60%, #ffffff 100%)" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 inline-block" />
              {clinic.name}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight">
              Making Health Care<br />
              <span style={{ color: "#1565C0" }}>Better Together</span>
            </h1>
            <p className="text-slate-500 text-base max-w-md leading-relaxed">
              Welcome back, {firstName}. Manage your appointments, track your health journey, and connect with our care team — all in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <BookButton clinicSlug={clinicSlug} />
              <a
                href={`/${clinicSlug}`}
                className="inline-flex items-center gap-2 rounded-full border-2 border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 transition-colors"
              >
                View Departments
              </a>
            </div>
          </div>

          <div className="flex-shrink-0 hidden md:block">
            <div
              className="w-64 h-64 rounded-3xl flex items-center justify-center relative overflow-hidden shadow-lg"
              style={{ background: "linear-gradient(145deg, #1565C0 0%, #1976D2 50%, #42A5F5 100%)" }}
            >
              <svg className="w-36 h-36 text-white/90" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <div className="absolute bottom-4 left-0 right-0 text-center text-white/80 text-xs font-medium">Your health, our priority</div>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="border-t border-blue-100 bg-white/60 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-6 py-4 grid grid-cols-3 divide-x divide-slate-200">
            {[
              { label: "Trusted Doctors", value: "50+" },
              { label: "Departments", value: "12" },
              { label: "Patients Served", value: "10K+" },
            ].map(({ label, value }) => (
              <div key={label} className="text-center px-4">
                <p className="text-xl font-bold" style={{ color: "#1565C0" }}>{value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appointments */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <AppointmentList clinicSlug={clinicSlug} />
      </section>
    </>
  )
}
