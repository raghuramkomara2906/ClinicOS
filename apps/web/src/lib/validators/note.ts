import { z } from "zod"

const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Invalid UUID")

export const saveNoteSchema = z.object({
  visitId:    uuid,
  authoredBy: uuid.optional(),
  rawInput:   z.string().min(1),
  subjective: z.string().optional(),
  objective:  z.string().optional(),
  assessment: z.string().optional(),
  plan:       z.string().optional(),
  fullNote:   z.string().optional(),
})

export const generateNoteSchema = z.object({
  chiefComplaint: z.string().min(1),
  vitals: z.object({
    bloodPressure:    z.string().optional(),
    heartRate:        z.number().optional(),
    temperatureC:     z.number().optional(),
    oxygenSaturation: z.number().optional(),
  }).optional(),
  history:  z.string().optional(),
  allergies: z.string().optional(),
  currentMedications: z.string().optional(),
})
