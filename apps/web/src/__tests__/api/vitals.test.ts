import { describe, it, expect, vi, beforeEach } from "vitest"
import { GET, POST } from "@/app/api/vitals/route"

const mockSaveVitals = vi.fn()
const mockGetLatestVitals = vi.fn()

vi.mock("@/services/TenantService", () => ({
  TenantService: {
    getDefault: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
    getBySlug: vi.fn().mockResolvedValue({ id: "clinic-1", slug: "sunrise" }),
  },
}))

vi.mock("@/services/VisitService", () => ({
  VisitService: vi.fn().mockImplementation(function () {
    return { saveVitals: mockSaveVitals, getLatestVitals: mockGetLatestVitals }
  }),
}))

const VISIT_ID = "123e4567-e89b-12d3-a456-426614174000"
const SAMPLE_VITALS = { id: "vitals-1", visit_id: VISIT_ID, blood_pressure_sys: 120, heart_rate: 72 }

describe("GET /api/vitals", () => {
  beforeEach(() => {
    mockGetLatestVitals.mockResolvedValue(SAMPLE_VITALS)
  })

  it("returns vitals for a visit", async () => {
    const req = new Request(`http://localhost/api/vitals?visitId=${VISIT_ID}`)
    const res = await GET(req)
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.vitals.heart_rate).toBe(72)
  })

  it("returns 400 when visitId is missing", async () => {
    const res = await GET(new Request("http://localhost/api/vitals"))
    expect(res.status).toBe(400)
  })

  it("returns null vitals when none recorded yet", async () => {
    mockGetLatestVitals.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/vitals?visitId=${VISIT_ID}`)
    const res = await GET(req)
    expect(res.status).toBe(200)
    expect((await res.json()).vitals).toBeNull()
  })
})

describe("POST /api/vitals", () => {
  beforeEach(() => {
    mockSaveVitals.mockResolvedValue(SAMPLE_VITALS)
  })

  it("saves vitals for valid input", async () => {
    const req = new Request("http://localhost/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitId: VISIT_ID,
        bloodPressureSys: 120,
        bloodPressureDia: 80,
        heartRate: 72,
        temperatureC: 36.8,
        oxygenSaturation: 98,
      }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    expect((await res.json()).vitals.heart_rate).toBe(72)
  })

  it("accepts POST with only visitId (all vitals optional)", async () => {
    const req = new Request("http://localhost/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId: VISIT_ID }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
  })

  it("returns 400 for out-of-range systolic BP (> 300)", async () => {
    const req = new Request("http://localhost/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId: VISIT_ID, bloodPressureSys: 999 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("returns 400 when visitId is missing", async () => {
    const req = new Request("http://localhost/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heartRate: 72 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it("returns 400 for invalid oxygen saturation (< 50)", async () => {
    const req = new Request("http://localhost/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId: VISIT_ID, oxygenSaturation: 20 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
