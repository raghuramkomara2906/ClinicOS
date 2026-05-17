import { z } from "zod"

const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Invalid UUID")

export const createVitalsSchema = z.object({
  visitId: uuid,
  bloodPressureSys: z.number().int().min(40).max(300).optional(),
  bloodPressureDia: z.number().int().min(20).max(200).optional(),
  heartRate: z.number().int().min(20).max(300).optional(),
  temperatureC: z.number().min(30).max(45).optional(),
  oxygenSaturation: z.number().int().min(50).max(100).optional(),
  chiefComplaint: z.string().optional(),
})
