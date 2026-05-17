import Link from "next/link"
import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"

const DEPARTMENTS = [
  { icon: "🫀", name: "Cardiology",    desc: "Heart & vascular care" },
  { icon: "🧠", name: "Neurology",     desc: "Brain & nervous system" },
  { icon: "🦷", name: "Dental",        desc: "Oral health & hygiene" },
  { icon: "👁️", name: "Ophthalmology", desc: "Eye care & vision" },
  { icon: "🦴", name: "Orthopedics",   desc: "Bones, joints & spine" },
  { icon: "🩺", name: "General",       desc: "Primary & preventive care" },
]

const DOCTORS = [
  { name: "Dr. Sarah Mitchell", specialty: "Cardiologist",   initials: "SM" },
  { name: "Dr. James Okafor",   specialty: "Neurologist",    initials: "JO" },
  { name: "Dr. Priya Nair",     specialty: "Pediatrician",   initials: "PN" },
]

export default async function ClinicPublicPage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* Top bar */}
      <div className="border-b border-slate-100 bg-slate-50 hidden md:block">
        <div className="max-w-6xl mx-auto px-6 h-9 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-6">
            {clinic.email && (
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                {clinic.email}
              </span>
            )}
            {clinic.phone && (
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                {clinic.phone}
              </span>
            )}
            {clinic.address && (
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                Find our Location
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {["f", "t", "in", "g+", "v"].map((s) => (
              <span key={s} className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500 cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition-colors">{s}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Nav */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: "#1565C0" }}>
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 leading-none">{clinic.name}</p>
              <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">Health Solution</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {["Home", "About", "Department", "Doctors", "Blog", "Contact"].map((item) => (
              <a
                key={item}
                href={item === "Department" ? "#departments" : item === "Doctors" ? "#doctors" : item === "Contact" ? "#contact" : "#"}
                className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={`/${clinicSlug}/portal/login`}
              className="hidden sm:block text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
            >
              Patient Portal
            </Link>
            <Link
              href={`/${clinicSlug}/portal/signup`}
              className="rounded-full px-5 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-all"
              style={{ backgroundColor: "#1565C0" }}
            >
              Book Now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #e8f0fb 0%, #f0f7ff 50%, #ffffff 100%)" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-12">
          {/* Text */}
          <div className="flex-1 space-y-7">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 inline-block animate-pulse" />
              Accepting New Patients
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-800 leading-[1.1]">
              Making Health Care<br />
              <span style={{ color: "#1565C0" }}>Better Together</span>
            </h1>
            <p className="text-slate-500 text-lg leading-relaxed max-w-lg">
              Also you dry creeping beast multiply fourth abundantly our signs bring out. Won form living. Whose dry you seasons divide given gathering great in whose you'll greater let liven form beast sinthete better together these place absolute right.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#download"
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:opacity-90 transition-all"
                style={{ backgroundColor: "#1565C0" }}
              >
                Download Patient App
              </a>
              <a
                href="#departments"
                className="inline-flex items-center gap-2 rounded-full border-2 border-slate-300 px-7 py-3.5 text-sm font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700 transition-all"
              >
                View Department
              </a>
            </div>
          </div>

          {/* Illustration */}
          <div className="flex-shrink-0 relative">
            <div
              className="w-72 h-72 md:w-80 md:h-80 rounded-3xl relative overflow-hidden shadow-2xl"
              style={{ background: "linear-gradient(145deg, #1565C0 0%, #1976D2 50%, #64B5F6 100%)" }}
            >
              {/* Doctor silhouette */}
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-48 h-48 text-white/80" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2a5 5 0 100 10A5 5 0 0012 2zM12 14c-5.33 0-8 2.67-8 4v2h16v-2c0-1.33-2.67-4-8-4z" />
                </svg>
              </div>
              {/* Stethoscope badge */}
              <div className="absolute bottom-5 left-5 right-5 bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2.5 flex items-center gap-3">
                <span className="text-2xl">🩺</span>
                <div>
                  <p className="text-white text-xs font-bold">Expert Care</p>
                  <p className="text-blue-200 text-[10px]">50+ Specialists available</p>
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-lg px-4 py-2.5 border border-slate-100">
              <p className="text-xl font-bold" style={{ color: "#1565C0" }}>10K+</p>
              <p className="text-[10px] text-slate-500">Patients Served</p>
            </div>
            <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg px-4 py-2.5 border border-slate-100">
              <p className="text-xl font-bold text-green-600">98%</p>
              <p className="text-[10px] text-slate-500">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 divide-x divide-slate-100">
          {[
            { value: "50+",  label: "Expert Doctors" },
            { value: "12",   label: "Departments" },
            { value: "10K+", label: "Patients Served" },
            { value: "15+",  label: "Years Experience" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center px-4">
              <p className="text-3xl font-bold" style={{ color: "#1565C0" }}>{value}</p>
              <p className="text-sm text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#1565C0" }}>Our Services</p>
            <h2 className="text-3xl font-bold text-slate-800">Medical Departments</h2>
            <p className="text-slate-500 mt-2 max-w-md mx-auto text-sm">Comprehensive care across all major specialties, delivered by experienced medical professionals.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {DEPARTMENTS.map(({ icon, name, desc }) => (
              <div
                key={name}
                className="group bg-white rounded-2xl border border-slate-100 p-6 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-colors group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: "#e8f0fb" }}
                >
                  {icon}
                </div>
                <h3 className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">{name}</h3>
                <p className="text-sm text-slate-500 mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section id="doctors" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#1565C0" }}>Our Team</p>
            <h2 className="text-3xl font-bold text-slate-800">Meet Our Doctors</h2>
            <p className="text-slate-500 mt-2 text-sm">Experienced specialists committed to your health and well-being.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DOCTORS.map(({ name, specialty, initials }) => (
              <div key={name} className="group rounded-2xl border border-slate-100 bg-white p-6 text-center hover:shadow-lg hover:border-blue-200 transition-all">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold text-white mx-auto mb-4 shadow-md"
                  style={{ background: "linear-gradient(135deg, #1565C0, #42A5F5)" }}
                >
                  {initials}
                </div>
                <h3 className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">{name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{specialty}</p>
                <Link
                  href={`/${clinicSlug}/portal/signup`}
                  className="mt-4 inline-block text-xs font-semibold rounded-full px-5 py-1.5 border-2 transition-colors hover:text-white"
                  style={{ borderColor: "#1565C0", color: "#1565C0" }}
                  onMouseOver={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#1565C0"; (e.currentTarget as HTMLElement).style.color = "white" }}
                  onMouseOut={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = ""; (e.currentTarget as HTMLElement).style.color = "#1565C0" }}
                >
                  Book Appointment
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* App Download */}
      <section id="download" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#1565C0" }}>Patient App</p>
            <h2 className="text-3xl font-bold text-slate-800">Book appointments from your phone</h2>
            <p className="text-slate-500 text-base leading-relaxed max-w-md">Download the ClinicOS patient app to book confirmed slots, get push notification reminders, cancel or reschedule — all from your mobile.</p>
            <ul className="space-y-2 text-sm text-slate-600">
              {["Pick available slots and confirm instantly","Cancel or reschedule with one tap","Push notification reminders","View your full visit history"].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: "#1565C0" }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex gap-3 pt-2">
              <div className="rounded-xl border-2 border-slate-200 px-5 py-3 flex items-center gap-3 hover:border-blue-400 cursor-pointer transition-colors">
                <span className="text-2xl">🍎</span>
                <div><p className="text-[10px] text-slate-400 font-semibold">Download on the</p><p className="text-sm font-bold text-slate-800">App Store</p></div>
              </div>
              <div className="rounded-xl border-2 border-slate-200 px-5 py-3 flex items-center gap-3 hover:border-blue-400 cursor-pointer transition-colors">
                <span className="text-2xl">🤖</span>
                <div><p className="text-[10px] text-slate-400 font-semibold">Get it on</p><p className="text-sm font-bold text-slate-800">Google Play</p></div>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0">
            <div className="w-56 h-96 rounded-3xl border-4 border-slate-800 bg-slate-800 flex flex-col overflow-hidden shadow-2xl relative">
              <div className="bg-slate-900 h-6 flex items-center justify-center">
                <div className="w-16 h-1.5 bg-slate-600 rounded-full" />
              </div>
              <div className="flex-1 flex flex-col" style={{ background: "linear-gradient(145deg, #1565C0, #1976D2)" }}>
                <div className="px-4 pt-4 pb-3">
                  <p className="text-white text-xs font-bold opacity-75">ClinicOS</p>
                  <p className="text-white text-base font-bold mt-1">Book Appointment</p>
                </div>
                <div className="flex-1 bg-slate-50 rounded-t-2xl px-3 pt-3 space-y-2">
                  {["9:00 AM","9:15 AM","9:30 AM","10:00 AM"].map((t, i) => (
                    <div key={t} className={`rounded-xl p-2.5 flex items-center justify-between ${i === 1 ? "text-white" : "bg-white"}`} style={i === 1 ? { backgroundColor: "#1565C0" } : {}}>
                      <span className={`text-xs font-bold ${i === 1 ? "text-white" : "text-slate-700"}`}>{t}</span>
                      {i === 1 && <span className="text-white text-xs">✓</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section
        className="py-16"
        style={{ background: "linear-gradient(135deg, #1565C0 0%, #1976D2 60%, #42A5F5 100%)" }}
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-white text-center md:text-left">
            <h2 className="text-2xl font-bold">Ready to take control of your health?</h2>
            <p className="text-blue-100 mt-1 text-sm">Book an appointment today and meet our care team.</p>
          </div>
          <div className="flex gap-4 shrink-0">
            <Link
              href={`/${clinicSlug}/portal/signup`}
              className="rounded-full bg-white px-7 py-3 text-sm font-bold hover:opacity-90 transition-all"
              style={{ color: "#1565C0" }}
            >
              Make An Appointment
            </Link>
            <Link
              href={`/${clinicSlug}/portal/login`}
              className="rounded-full border-2 border-white/40 px-7 py-3 text-sm font-bold text-white hover:bg-white/10 transition-all"
            >
              Patient Login
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#1565C0" }}>Get In Touch</p>
            <h2 className="text-3xl font-bold text-slate-800">Contact Us</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                ),
                label: "Phone",
                value: clinic.phone ?? "+1 (555) 000-0000",
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                ),
                label: "Email",
                value: clinic.email ?? "contact@clinic.com",
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                ),
                label: "Address",
                value: clinic.address ?? "123 Health St, Medical City",
              },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-white rounded-2xl border border-slate-100 p-6 flex items-start gap-4 hover:shadow-md hover:border-blue-200 transition-all">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white" style={{ backgroundColor: "#1565C0" }}>
                  {icon}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">{label}</p>
                  <p className="text-sm font-medium text-slate-700">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ backgroundColor: "#1565C0" }}>
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
              </svg>
            </div>
            <span className="text-sm font-bold">{clinic.name}</span>
          </div>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} {clinic.name} · Powered by ClinicOS</p>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <Link href={`/${clinicSlug}/portal/login`} className="hover:text-white transition-colors">Patient Portal</Link>
            <Link href={`/${clinicSlug}/staff/login`} className="hover:text-white transition-colors">Staff Login</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
