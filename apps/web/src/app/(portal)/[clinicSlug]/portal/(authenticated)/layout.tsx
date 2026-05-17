import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TenantService } from "@/services/TenantService"
import { PortalTopbar } from "@/modules/patients/components/portal/PortalTopbar"
import { roleHome } from "@/lib/auth/roles"
import type { Role } from "@/lib/auth/roles"

export default async function PortalAuthenticatedLayout({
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

  if (!user) redirect(`/${clinicSlug}/portal/login`)

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "patient") {
    const role = profile?.role as Role | undefined
    redirect(role ? roleHome(role, clinicSlug) : `/${clinicSlug}/staff/login`)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PortalTopbar userName={profile?.full_name ?? user.email ?? ""} clinicSlug={clinicSlug} />
      <main>{children}</main>
    </div>
  )
}
