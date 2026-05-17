import { describe, it, expect } from "vitest"
import { createPatientSchema } from "@/lib/validators/patients"
import { createVisitSchema, updateVisitStatusSchema } from "@/lib/validators/visit"
import { createVitalsSchema } from "@/lib/validators/vitals"

// ─── Patient schema ──────────────────────────────────────────────────────────

describe("createPatientSchema", () => {
  const valid = { fullName: "Jane Doe", dateOfBirth: "1990-01-15" }

  it("accepts minimal valid input", () => {
    expect(createPatientSchema.safeParse(valid).success).toBe(true)
  })

  it("accepts all optional fields", () => {
    const result = createPatientSchema.safeParse({
      ...valid,
      gender: "female",
      phone: "555-1234",
      email: "jane@example.com",
      allergies: "Penicillin",
      chronicConditions: "Hypertension",
      preferredLanguage: "es",
    })
    expect(result.success).toBe(true)
  })

  it("rejects name shorter than 2 characters", () => {
    expect(createPatientSchema.safeParse({ ...valid, fullName: "J" }).success).toBe(false)
  })

  it("rejects invalid email", () => {
    expect(createPatientSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false)
  })

  it("accepts empty string email (optional field)", () => {
    expect(createPatientSchema.safeParse({ ...valid, email: "" }).success).toBe(true)
  })

  it("rejects invalid gender enum", () => {
    expect(createPatientSchema.safeParse({ ...valid, gender: "alien" }).success).toBe(false)
  })

  it("rejects missing fullName", () => {
    expect(createPatientSchema.safeParse({ dateOfBirth: "1990-01-15" }).success).toBe(false)
  })

  it("defaults preferredLanguage to 'en'", () => {
    const result = createPatientSchema.safeParse(valid)
    expect(result.success && result.data.preferredLanguage).toBe("en")
  })
})

// ─── Visit schema ─────────────────────────────────────────────────────────────

describe("createVisitSchema", () => {
  const validUUID = "123e4567-e89b-12d3-a456-426614174000"

  it("accepts valid patientId", () => {
    expect(createVisitSchema.safeParse({ patientId: validUUID }).success).toBe(true)
  })

  it("accepts all fields", () => {
    expect(createVisitSchema.safeParse({
      patientId: validUUID,
      clinicId: validUUID,
      chiefComplaint: "Headache",
      visitDate: "2026-05-17",
    }).success).toBe(true)
  })

  it("rejects invalid UUID", () => {
    expect(createVisitSchema.safeParse({ patientId: "not-a-uuid" }).success).toBe(false)
  })

  it("rejects missing patientId", () => {
    expect(createVisitSchema.safeParse({}).success).toBe(false)
  })
})

describe("updateVisitStatusSchema", () => {
  it.each(["waiting", "with_nurse", "with_doctor", "completed", "cancelled"])(
    "accepts status '%s'",
    (status) => {
      expect(updateVisitStatusSchema.safeParse({ status }).success).toBe(true)
    }
  )

  it("rejects unknown status", () => {
    expect(updateVisitStatusSchema.safeParse({ status: "discharged" }).success).toBe(false)
  })
})

// ─── Vitals schema ────────────────────────────────────────────────────────────

describe("createVitalsSchema", () => {
  const visitId = "123e4567-e89b-12d3-a456-426614174000"

  it("accepts visitId only", () => {
    expect(createVitalsSchema.safeParse({ visitId }).success).toBe(true)
  })

  it("accepts full vitals", () => {
    expect(createVitalsSchema.safeParse({
      visitId,
      bloodPressureSys: 120,
      bloodPressureDia: 80,
      heartRate: 72,
      temperatureC: 36.8,
      oxygenSaturation: 98,
      chiefComplaint: "Cough",
    }).success).toBe(true)
  })

  it("rejects systolic BP below 40", () => {
    expect(createVitalsSchema.safeParse({ visitId, bloodPressureSys: 10 }).success).toBe(false)
  })

  it("rejects systolic BP above 300", () => {
    expect(createVitalsSchema.safeParse({ visitId, bloodPressureSys: 400 }).success).toBe(false)
  })

  it("rejects oxygen saturation below 50", () => {
    expect(createVitalsSchema.safeParse({ visitId, oxygenSaturation: 20 }).success).toBe(false)
  })

  it("rejects temperature below 30", () => {
    expect(createVitalsSchema.safeParse({ visitId, temperatureC: 25 }).success).toBe(false)
  })

  it("rejects invalid visitId UUID", () => {
    expect(createVitalsSchema.safeParse({ visitId: "bad-id" }).success).toBe(false)
  })
})
