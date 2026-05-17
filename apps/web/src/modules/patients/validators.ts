import { z } from "zod"

export const createPatientSchema = z.object({
  fullName: z.string().min(2),
  dateOfBirth: z.string(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  phone: z.string().optional(),
  email: z.email().optional().or(z.literal("")),
  preferredLanguage: z.string().default("en"),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
})

export type CreatePatientInput = z.infer<typeof createPatientSchema>
