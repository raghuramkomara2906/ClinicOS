import { z } from "zod"

export const saveNoteSchema = z.object({
  visitId:    z.uuid(),
  authoredBy: z.uuid().optional(),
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
  history:            z.string().optional(),
  allergies:          z.string().optional(),
  currentMedications: z.string().optional(),
})

export type SaveNoteInput = z.infer<typeof saveNoteSchema>
export type GenerateNoteInput = z.infer<typeof generateNoteSchema>
