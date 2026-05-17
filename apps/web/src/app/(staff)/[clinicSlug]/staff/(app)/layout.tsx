import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TenantService } from "@/services/TenantService"
import { roleHome, type Role } from "@/lib/auth/roles"
import { Sidebar } from "@/components/layout/Sidebar"
import { Topbar } from "@/components/layout/Topbar"

export default async function StaffAppLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params

  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) redirect("/")

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect(`/${clinicSlug}/staff/login`)

  const role = user.app_metadata?.role as Role | undefined

  if (!role || role === "patient") redirect(`/${clinicSlug}/portal`)

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single()

  const userName = profile?.full_name ?? user.email ?? ""

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar role={role} clinicSlug={clinicSlug} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar userName={userName} clinicSlug={clinicSlug} />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
