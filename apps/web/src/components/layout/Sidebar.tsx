"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { roleNav, type Role } from "@/lib/auth/roles"

export function Sidebar({ role, clinicSlug }: { role: Role; clinicSlug: string }) {
  const pathname = usePathname()
  const nav = roleNav(role, clinicSlug)

  return (
    <div className="w-56 shrink-0 h-screen bg-slate-900 text-white flex flex-col">
      <div className="px-4 py-5 border-b border-slate-700">
        <span className="text-base font-semibold tracking-tight">ClinicOS</span>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        {nav.map(({ label, href }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={`block rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-slate-700 text-white font-medium"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-3 border-t border-slate-700">
        <span className="text-xs text-slate-400 capitalize">{role}</span>
      </div>
    </div>
  )
}
