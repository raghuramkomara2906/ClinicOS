import { z } from "zod"

const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Invalid UUID")

export const createVisitSchema = z.object({
  patientId: uuid,
  clinicId: uuid.optional(),
  chiefComplaint: z.string().optional(),
  visitDate: z.string().optional(),
})

export const updateVisitStatusSchema = z.object({
  status: z.enum(["waiting", "with_nurse", "with_doctor", "completed", "cancelled"]),
})
