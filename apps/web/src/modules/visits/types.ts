export type VisitStatus = "booked" | "waiting" | "with_nurse" | "with_doctor" | "completed" | "cancelled"

export type Visit = {
  id: string
  clinic_id: string
  patient_id: string
  status: VisitStatus
  visit_date: string
  chief_complaint: string | null
  created_at: string
  updated_at: string
}

export type Vitals = {
  id: string
  visit_id: string
  blood_pressure_sys: number | null
  blood_pressure_dia: number | null
  heart_rate: number | null
  temperature_c: number | null
  oxygen_saturation: number | null
  chief_complaint: string | null
  created_at: string
}

export type VisitInsert = Omit<Visit, "id" | "created_at" | "updated_at">
export type VitalsInsert = Omit<Vitals, "id" | "created_at">
