import { redirect } from "next/navigation"
import { TenantService } from "@/services/TenantService"

export default async function RootPage() {
  const clinic = await TenantService.getDefault()
  if (!clinic) redirect("/platform/admin")
  redirect(`/${clinic.slug}`)
}
