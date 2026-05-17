import { describe, it, expect, vi, beforeEach } from "vitest"
import { makeBuilder, mockAdminFrom } from "../helpers/mockSupabase"

vi.mock("react", async (orig) => {
  const actual = await orig<typeof import("react")>()
  return { ...actual, cache: (fn: unknown) => fn }
})

vi.mock("@/lib/supabase/admin", () => ({ supabaseAdmin: {} }))

describe("TenantService.isSlugFormat", () => {
  // Import after mocks are hoisted
  it("accepts lowercase alphanumeric slugs", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("sunrise")).toBe(true)
    expect(TenantService.isSlugFormat("sunrise-family")).toBe(true)
    expect(TenantService.isSlugFormat("clinic123")).toBe(true)
  })

  it("rejects slugs shorter than 3 chars", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("ab")).toBe(false)
  })

  it("rejects slugs with uppercase letters", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("Sunrise")).toBe(false)
  })

  it("rejects slugs with leading hyphen", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("-sunrise")).toBe(false)
  })

  it("rejects slugs with trailing hyphen", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("sunrise-")).toBe(false)
  })

  it("rejects slugs with special characters", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("sun_rise")).toBe(false)
    expect(TenantService.isSlugFormat("sun rise")).toBe(false)
  })

  it("rejects slugs longer than 63 chars", async () => {
    const { TenantService } = await import("@/services/TenantService")
    expect(TenantService.isSlugFormat("a".repeat(64))).toBe(false)
  })
})

describe("TenantService.getBySlug", () => {
  beforeEach(() => vi.resetModules())

  it("returns clinic when found", async () => {
    const clinic = { id: "1", slug: "sunrise", name: "Sunrise Clinic", is_active: true }
    const builder = makeBuilder({ data: clinic, error: null })
    const mockAdmin = mockAdminFrom(builder)
    vi.doMock("@/lib/supabase/admin", () => ({ supabaseAdmin: mockAdmin }))
    vi.doMock("react", async (orig) => {
      const actual = await orig<typeof import("react")>()
      return { ...actual, cache: (fn: unknown) => fn }
    })
    const { TenantService } = await import("@/services/TenantService")
    const result = await TenantService.getBySlug("sunrise")
    expect(result).toEqual(clinic)
    expect(mockAdmin.from).toHaveBeenCalledWith("clinics")
  })

  it("returns null when not found", async () => {
    const builder = makeBuilder({ data: null, error: null })
    const mockAdmin = mockAdminFrom(builder)
    vi.doMock("@/lib/supabase/admin", () => ({ supabaseAdmin: mockAdmin }))
    vi.doMock("react", async (orig) => {
      const actual = await orig<typeof import("react")>()
      return { ...actual, cache: (fn: unknown) => fn }
    })
    const { TenantService } = await import("@/services/TenantService")
    const result = await TenantService.getBySlug("unknown")
    expect(result).toBeNull()
  })
})
