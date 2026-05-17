import { describe, it, expect, vi, beforeEach } from "vitest"
import { makeBuilder } from "../helpers/mockSupabase"

const mockFrom = vi.fn()
const mockAdminCreate = vi.fn()
const mockAdminDelete = vi.fn()

const CLINIC = { id: "clinic-1", slug: "sunrise", is_active: true }

vi.mock("@/services/TenantService", () => ({
  TenantService: {
    getBySlug: vi.fn().mockResolvedValue(CLINIC),
    getDefault: vi.fn().mockResolvedValue(CLINIC),
    isSlugFormat: (s: string) => /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(s),
  },
}))

vi.mock("@/lib/supabase/admin", () => ({
  supabaseAdmin: {
    from: mockFrom,
    auth: { admin: { createUser: mockAdminCreate, deleteUser: mockAdminDelete } },
  },
}))

const VALID_BODY = {
  email: "patient@example.com",
  password: "Password123",
  fullName: "Jane Patient",
  clinicSlug: "sunrise",
}

async function callSignup(body: object) {
  const { POST } = await import("@/app/api/auth/signup/route")
  return POST(new Request("http://localhost/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }))
}

describe("POST /api/auth/signup", () => {
  beforeEach(() => {
    vi.resetModules()
    // Email not already registered
    mockFrom.mockReturnValue(makeBuilder({ data: null, error: null }))
    mockAdminCreate.mockResolvedValue({ data: { user: { id: "new-uid" } }, error: null })
    mockAdminDelete.mockResolvedValue({ error: null })
  })

  it("returns 400 when required fields are missing", async () => {
    const res = await callSignup({ email: "a@b.com" })
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/required/i)
  })

  it("returns 400 for password shorter than 8 chars", async () => {
    const res = await callSignup({ ...VALID_BODY, password: "short" })
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/8 characters/i)
  })

  it("returns 409 when email already registered at clinic", async () => {
    mockFrom.mockReturnValue(makeBuilder({ data: { id: "existing-patient" }, error: null }))
    const res = await callSignup(VALID_BODY)
    expect(res.status).toBe(409)
    expect((await res.json()).error).toMatch(/already exists/i)
  })

  it("returns 404 when clinic not found", async () => {
    const { TenantService } = await import("@/services/TenantService")
    vi.mocked(TenantService.getBySlug).mockResolvedValueOnce(null)
    const res = await callSignup(VALID_BODY)
    expect(res.status).toBe(404)
  })

  it("returns 400 when auth user creation fails", async () => {
    mockAdminCreate.mockResolvedValue({ data: { user: null }, error: { message: "User exists" } })
    const res = await callSignup(VALID_BODY)
    expect(res.status).toBe(400)
  })
})
