"use client"

import { useState, useEffect, useCallback } from "react"

type Role = "admin" | "doctor" | "nurse" | "receptionist" | "patient"
type User = { id: string; email: string; fullName: string | null; role: Role | null; createdAt: string }

const ROLES: Role[] = ["admin", "doctor", "nurse", "receptionist", "patient"]
const ROLE_COLORS: Record<Role, string> = {
  admin:        "bg-purple-100 text-purple-700",
  doctor:       "bg-blue-100 text-blue-700",
  nurse:        "bg-green-100 text-green-700",
  receptionist: "bg-orange-100 text-orange-700",
  patient:      "bg-teal-100 text-teal-700",
}

export function UserManagementPanel() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to load users")
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function handleRoleChange(id: string, role: Role) {
    const res = await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }) })
    if (res.ok) setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)))
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user? This cannot be undone.")) return
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" })
    if (res.ok) setUsers((prev) => prev.filter((u) => u.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowCreate(true)} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">+ New User</button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="rounded-xl border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Email</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Role</th>
              <th className="px-4 py-3 text-left font-medium text-slate-600">Joined</th>
              <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No users yet.</td></tr>
            ) : users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{user.fullName ?? <span className="text-slate-400">—</span>}</td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3">
                  <select value={user.role ?? ""} onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                    className={`rounded-full px-2 py-0.5 text-xs font-medium border-0 cursor-pointer ${user.role ? ROLE_COLORS[user.role] : "bg-slate-100 text-slate-500"}`}>
                    {!user.role && <option value="">No role</option>}
                    {ROLES.map((r) => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleDelete(user.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showCreate && <CreateUserDialog onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); fetchUsers() }} />}
    </div>
  )
}

function CreateUserDialog({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ fullName: "", email: "", password: "", role: "nurse" as Role, dateOfBirth: "", gender: "", phone: "" })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof typeof form, value: string) { setForm((prev) => ({ ...prev, [field]: value })) }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? "Failed to create user")
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 className="mb-4 text-lg font-semibold">New User</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[{ label: "Full Name *", field: "fullName", type: "text", placeholder: "Jane Smith", required: true }, { label: "Email *", field: "email", type: "email", placeholder: "jane@clinic.com", required: true }, { label: "Password *", field: "password", type: "password", placeholder: "Min. 8 characters", required: true }].map(({ label, field, type, placeholder, required }) => (
            <div key={field} className="space-y-1">
              <label className="block text-xs font-medium text-slate-500">{label}</label>
              <input required={required} type={type} minLength={field === "password" ? 8 : undefined} value={form[field as keyof typeof form]} onChange={(e) => set(field as keyof typeof form, e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder={placeholder} />
            </div>
          ))}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-500">Role *</label>
            <select value={form.role} onChange={(e) => set("role", e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm">
              {ROLES.map((r) => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">{saving ? "Creating…" : "Create User"}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
