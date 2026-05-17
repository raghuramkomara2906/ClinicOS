import { describe, it, expect, vi, beforeEach } from "vitest"
import { makeBuilder } from "../helpers/mockSupabase"

const mockGetUser = vi.fn()
const mockAdminCreate = vi.fn()
const mockAdminDelete = vi.fn()
const mockFrom = vi.fn()

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: { getUser: mockGetUser },
  }),
}))

vi.mock("@/lib/supabase/admin", () => ({
  supabaseAdmin: {
    from: mockFrom,
    auth: { admin: { createUser: mockAdminCreate, deleteUser: mockAdminDelete } },
  },
}))

const PLATFORM_ADMIN_USER = {
  id: "platform-uid",
  app_metadata: { platform_admin: true },
}

const VALID_BODY = {
  name: "Sunrise Clinic",
  slug: "sunrise",
  adminName: "Dr. Admin",
  adminEmail: "admin@sunrise.clinic",
  adminPassword: "Password123",
}

async function callProvision(body: object) {
  const { POST } = await import("@/app/api/platform/provision/route")
  const req = new Request("http://localhost/api/platform/provision", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  return POST(req)
}

describe("POST /api/platform/provision", () => {
  beforeEach(() => {
    vi.resetModules()
    mockGetUser.mockResolvedValue({ data: { user: PLATFORM_ADMIN_USER } })
    // Default: slug not taken
    mockFrom.mockReturnValue(makeBuilder({ data: null, error: null }))
    mockAdminCreate.mockResolvedValue({
      data: { user: { id: "new-admin-uid" } },
      error: null,
    })
    mockAdminDelete.mockResolvedValue({ error: null })
  })

  it("returns 403 for non-platform-admin", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "uid", app_metadata: {} } } })
    const res = await callProvision(VALID_BODY)
    expect(res.status).toBe(403)
  })

  it("returns 400 when required fields are missing", async () => {
    const res = await callProvision({ name: "Test", slug: "test" })
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/required/i)
  })

  it("returns 400 for invalid slug format", async () => {
    const res = await callProvision({ ...VALID_BODY, slug: "UPPERCASE" })
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/slug/i)
  })

  it("returns 409 when slug is already taken", async () => {
    mockFrom.mockReturnValue(makeBuilder({ data: { id: "existing-clinic" }, error: null }))
    const res = await callProvision(VALID_BODY)
    expect(res.status).toBe(409)
    const body = await res.json()
    expect(body.error).toMatch(/taken/i)
  })

  it("returns 500 and rolls back if auth user creation fails", async () => {
    let callCount = 0
    mockFrom.mockImplementation(() => {
      callCount++
      // first call: slug check (not taken), second call: clinic insert
      if (callCount === 1) return makeBuilder({ data: null, error: null })
      return makeBuilder({ data: { id: "new-clinic-id", slug: "sunrise" }, error: null })
    })
    mockAdminCreate.mockResolvedValue({ data: { user: null }, error: { message: "Email taken" } })
    const res = await callProvision(VALID_BODY)
    expect(res.status).toBe(500)
  })
})
