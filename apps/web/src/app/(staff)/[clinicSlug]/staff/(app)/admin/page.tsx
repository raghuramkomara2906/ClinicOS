import { notFound } from "next/navigation"
import { TenantService } from "@/services/TenantService"
import { AdminService } from "@/services/AdminService"
import { UserManagementPanel } from "@/modules/admin/components/UserManagementPanel"

const ROLE_COLORS: Record<string, string> = {
  admin:        "bg-purple-100 text-purple-700",
  doctor:       "bg-blue-100 text-blue-700",
  nurse:        "bg-green-100 text-green-700",
  receptionist: "bg-orange-100 text-orange-700",
  patient:      "bg-teal-100 text-teal-700",
}

export default async function AdminPage({
  params,
}: {
  params: Promise<{ clinicSlug: string }>
}) {
  const { clinicSlug } = await params
  const clinic = await TenantService.getBySlug(clinicSlug)
  if (!clinic) notFound()

  const adminService = new AdminService(clinic.id)
  const [users, roleCounts] = await Promise.all([
    adminService.listUsers(),
    adminService.getRoleCounts(),
  ])

  const roleStats = ["admin", "doctor", "nurse", "receptionist", "patient"].map((role) => ({
    role,
    count: roleCounts[role] ?? 0,
  }))

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
        <p className="text-sm text-slate-500 mt-1">Manage staff accounts, roles, and patient access.</p>
      </div>

      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 p-4">
          <p className="text-3xl font-bold text-slate-800">{users.length}</p>
          <p className="text-xs text-slate-400 mt-1">Total users</p>
        </div>
        {roleStats.map(({ role, count }) => (
          <div key={role} className="bg-white rounded-2xl border border-slate-100 p-4">
            <p className="text-3xl font-bold text-slate-800">{count}</p>
            <div className="mt-1">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[role]}`}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">All Users</h3>
        <UserManagementPanel />
      </div>
    </div>
  )
}
