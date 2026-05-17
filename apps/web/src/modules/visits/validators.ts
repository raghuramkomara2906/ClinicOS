import { z } from "zod"

export const createVisitSchema = z.object({
  patientId: z.uuid(),
  clinicId: z.uuid().optional(),
  chiefComplaint: z.string().optional(),
  visitDate: z.string().optional(),
})

export const updateVisitStatusSchema = z.object({
  status: z.enum(["booked", "waiting", "with_nurse", "with_doctor", "completed", "cancelled"]),
})

export const createVitalsSchema = z.object({
  visitId: z.string().min(1),
  bloodPressureSys: z.number().min(50).max(300).optional(),
  bloodPressureDia: z.number().min(30).max(200).optional(),
  heartRate: z.number().min(20).max(300).optional(),
  temperatureC: z.number().min(30).max(45).optional(),
  oxygenSaturation: z.number().min(50).max(100).optional(),
  chiefComplaint: z.string().optional(),
})

export type CreateVisitInput = z.infer<typeof createVisitSchema>
export type UpdateVisitStatusInput = z.infer<typeof updateVisitStatusSchema>
export type CreateVitalsInput = z.infer<typeof createVitalsSchema>
