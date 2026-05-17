import { describe, it, expect, vi, beforeEach } from "vitest"
import { GET, POST } from "@/app/api/visits/route"
import { PATCH } from "@/app/api/visits/[id]/route"
import { TenantService } from "@/services/TenantService"

const mockListVisits = vi.fn()
const mockCreateVisit = vi.fn()
const mockUpdateStatus = vi.fn()
const mockGetVisit = vi.fn()

vi.mock("@/services/TenantService", () => ({
  TenantService: {
    getBySlug: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
    getDefault: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
  },
}))

vi.mock("@/services/VisitService", () => ({
  VisitService: vi.fn().mockImplementation(function () {
    return {
      listVisits: mockListVisits,
      createVisit: mockCreateVisit,
      updateStatus: mockUpdateStatus,
      getVisit: mockGetVisit,
    }
  }),
}))

const VISIT_UUID = "123e4567-e89b-12d3-a456-426614174000"
const SAMPLE_VISIT = { id: "visit-1", status: "waiting", chief_complaint: "Headache", patient_id: "patient-1" }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(TenantService.getBySlug).mockResolvedValue({ id: "clinic-1", slug: "sunrise" })
  vi.mocked(TenantService.getDefault).mockResolvedValue({ id: "clinic-1", slug: "sunrise" })
  mockListVisits.mockResolvedValue([SAMPLE_VISIT])
  mockCreateVisit.mockResolvedValue(SAMPLE_VISIT)
  mockUpdateStatus.mockResolvedValue({ ...SAMPLE_VISIT, status: "with_nurse" })
  mockGetVisit.mockResolvedValue(SAMPLE_VISIT)
})

describe("GET /api/visits", () => {
  it("returns visit list for a clinic", async () => {
    const res = await GET(new Request("http://localhost/api/visits?clinicSlug=sunrise"))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.visits).toHaveLength(1)
    expect(body.visits[0].status).toBe("waiting")
  })

  it("returns 404 for unknown clinic", async () => {
    // No clinicSlug in URL → resolveClinicId calls getDefault
    vi.mocked(TenantService.getDefault).mockResolvedValueOnce(null)
    const res = await GET(new Request("http://localhost/api/visits"))
    expect(res.status).toBe(404)
  })

  it("calls service with patientId filter when provided", async () => {
    mockListVisits.mockResolvedValue([])
    await GET(new Request(`http://localhost/api/visits?clinicSlug=sunrise&patientId=${VISIT_UUID}`))
    expect(mockListVisits).toHaveBeenCalledWith(
      expect.objectContaining({ patientId: VISIT_UUID })
    )
  })
})

describe("POST /api/visits", () => {
  it("creates a visit with valid UUID patientId", async () => {
    const req = new Request("http://localhost/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: VISIT_UUID }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    expect((await res.json()).visit.status).toBe("waiting")
  })

  it("returns 400 for invalid UUID patientId", async () => {
    const req = new Request("http://localhost/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: "not-a-uuid" }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})

describe("PATCH /api/visits/[id]", () => {
  it("updates visit status to a valid value", async () => {
    const req = new Request("http://localhost/api/visits/visit-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "with_nurse" }),
    })
    const res = await PATCH(req, { params: Promise.resolve({ id: "visit-1" }) })
    expect(res.status).toBe(200)
    expect((await res.json()).visit.status).toBe("with_nurse")
  })

  it("returns 400 for invalid status value", async () => {
    const req = new Request("http://localhost/api/visits/visit-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "discharged" }),
    })
    const res = await PATCH(req, { params: Promise.resolve({ id: "visit-1" }) })
    expect(res.status).toBe(400)
  })

  it.each(["waiting", "with_nurse", "with_doctor", "completed", "cancelled"] as const)(
    "accepts valid status '%s'",
    async (status) => {
      mockUpdateStatus.mockResolvedValue({ ...SAMPLE_VISIT, status })
      const req = new Request("http://localhost/api/visits/visit-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const res = await PATCH(req, { params: Promise.resolve({ id: "visit-1" }) })
      expect(res.status).toBe(200)
    }
  )
})
