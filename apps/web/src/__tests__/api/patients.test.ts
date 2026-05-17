import { describe, it, expect, vi, beforeEach } from "vitest"
import { GET, POST } from "@/app/api/patients/route"
import { TenantService } from "@/services/TenantService"

const mockListPatients = vi.fn()
const mockCreatePatient = vi.fn()

vi.mock("@/services/TenantService", () => ({
  TenantService: {
    getBySlug: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
    getDefault: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
  },
}))

vi.mock("@/services/PatientService", () => ({
  PatientService: vi.fn().mockImplementation(function () {
    return { listPatients: mockListPatients, createPatient: mockCreatePatient }
  }),
}))

const SAMPLE_PATIENT = { id: "patient-1", full_name: "Jane Doe", date_of_birth: "1990-01-15" }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(TenantService.getBySlug).mockResolvedValue({ id: "clinic-1", slug: "sunrise" })
  vi.mocked(TenantService.getDefault).mockResolvedValue({ id: "clinic-1", slug: "sunrise" })
  mockListPatients.mockResolvedValue([SAMPLE_PATIENT])
  mockCreatePatient.mockResolvedValue(SAMPLE_PATIENT)
})

describe("GET /api/patients", () => {
  it("returns patient list for valid clinic slug", async () => {
    const req = new Request("http://localhost/api/patients?clinicSlug=sunrise")
    const res = await GET(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.patients).toHaveLength(1)
    expect(body.patients[0].full_name).toBe("Jane Doe")
  })

  it("returns 404 for unknown clinic", async () => {
    // No clinicSlug in URL → only getDefault is called
    vi.mocked(TenantService.getDefault).mockResolvedValueOnce(null)
    const res = await GET(new Request("http://localhost/api/patients"))
    expect(res.status).toBe(404)
  })

  it("returns empty array when no patients exist", async () => {
    mockListPatients.mockResolvedValue([])
    const req = new Request("http://localhost/api/patients?clinicSlug=sunrise")
    const res = await GET(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.patients).toHaveLength(0)
  })
})

describe("POST /api/patients", () => {
  it("creates a patient with valid data", async () => {
    const req = new Request("http://localhost/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "Jane Doe", dateOfBirth: "1990-01-15", clinicSlug: "sunrise" }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    const body = await res.json()
    expect(body.patient.full_name).toBe("Jane Doe")
  })

  it("returns 400 for invalid data (name too short)", async () => {
    const req = new Request("http://localhost/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "J", dateOfBirth: "1990-01-15", clinicSlug: "sunrise" }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/validation/i)
  })

  it("returns 400 when fullName is missing", async () => {
    const req = new Request("http://localhost/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dateOfBirth: "1990-01-15", clinicSlug: "sunrise" }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
