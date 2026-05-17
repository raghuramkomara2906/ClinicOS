"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export function PortalTopbar({ userName, clinicSlug }: { userName: string; clinicSlug: string }) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push(`/${clinicSlug}/portal/login`)
  }

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: "#1565C0" }}>
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
            </svg>
          </div>
          <div>
            <span className="text-base font-bold text-slate-800">ClinicOS</span>
            <span className="ml-2 text-xs text-slate-400 font-medium">Health Solution</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          {[
            { label: "Home", href: `/${clinicSlug}/portal` },
            { label: "Appointments", href: `/${clinicSlug}/portal` },
            { label: "About", href: `/${clinicSlug}` },
            { label: "Contact", href: `/${clinicSlug}` },
          ].map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="text-sm text-slate-700 font-medium">{userName}</span>
          </div>
          <button
            onClick={handleSignOut}
            className="text-sm font-medium text-white px-4 py-1.5 rounded-full transition-colors"
            style={{ backgroundColor: "#1565C0" }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}
