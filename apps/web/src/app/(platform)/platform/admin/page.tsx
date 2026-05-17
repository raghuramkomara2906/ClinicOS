import Link from "next/link"
import { TenantService } from "@/services/TenantService"

export default async function PlatformAdminPage() {
  const clinics = await TenantService.listAll()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Clinics</h1>
          <p className="text-sm text-slate-500 mt-1">{clinics.length} registered clinic{clinics.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/platform/admin/provision"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Provision New Clinic
        </Link>
      </div>

      {clinics.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <p className="text-slate-400 text-sm">No clinics yet.</p>
          <Link
            href="/platform/admin/provision"
            className="mt-4 inline-block text-sm font-medium text-violet-600 hover:underline"
          >
            Provision your first clinic →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Clinic</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {clinics.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-800">{c.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{c.address ?? "No address"}</p>
                  </td>
                  <td className="px-5 py-3">
                    <code className="text-xs bg-slate-100 rounded px-2 py-0.5 text-slate-700">/{c.slug}</code>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{c.email ?? "—"}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${c.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${c.is_active ? "bg-green-500" : "bg-slate-400"}`} />
                      {c.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">
                    {new Date(c.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/${c.slug}/staff/login`} className="text-xs text-violet-600 hover:underline">
                        Staff login →
                      </Link>
                      <Link href={`/${c.slug}`} className="text-xs text-slate-400 hover:text-slate-600">
                        Public site
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
