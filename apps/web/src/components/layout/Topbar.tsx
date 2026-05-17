"use client"

import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

const TITLE_SUFFIXES: [string, string][] = [
  ["staff/dashboard",    "Dashboard"],
  ["staff/patients",     "Patients"],
  ["staff/nurse/queue",  "Nurse Queue"],
  ["staff/nurse/visit",  "Nurse Visit"],
  ["staff/doctor/queue", "Doctor Queue"],
  ["staff/doctor/visit", "Doctor Visit"],
  ["staff/admin",        "Admin"],
]

function getTitle(pathname: string): string {
  for (const [suffix, label] of TITLE_SUFFIXES) {
    if (pathname.includes(suffix)) return label
  }
  return "ClinicOS"
}

export function Topbar({ userName, clinicSlug }: { userName: string; clinicSlug: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push(`/${clinicSlug}/staff/login`)
  }

  return (
    <div className="h-14 bg-white border-b flex items-center px-6 justify-between shrink-0">
      <h1 className="text-sm font-medium text-slate-700">{getTitle(pathname)}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-500">{userName}</span>
        <button onClick={handleSignOut} className="text-xs text-slate-400 hover:text-slate-700">
          Sign out
        </button>
      </div>
    </div>
  )
}
