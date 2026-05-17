export type Patient = {
  id: string
  clinic_id: string
  full_name: string
  date_of_birth: string | null
  gender: "male" | "female" | "other" | "prefer_not_to_say" | null
  phone: string | null
  email: string | null
  preferred_language: string
  allergies: string | null
  chronic_conditions: string | null
  created_at: string
  updated_at: string
}

export type PatientInsert = Omit<Patient, "id" | "created_at" | "updated_at">
