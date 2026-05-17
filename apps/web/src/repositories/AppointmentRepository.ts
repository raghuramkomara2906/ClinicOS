import { SupabaseClient } from "@supabase/supabase-js"

export class AppointmentRepository {
  constructor(private db: SupabaseClient) {}

  async findByPatient(patientId: string) {
    const { data, error } = await this.db
      .from("visits")
      .select("id, visit_date, status, chief_complaint")
      .eq("patient_id", patientId)
      .order("visit_date", { ascending: false })
    if (error) throw error
    return data
  }

  async create(clinicId: string, patientId: string, visitDate: string, chiefComplaint: string) {
    const { data, error } = await this.db
      .from("visits")
      .insert({
        clinic_id: clinicId,
        patient_id: patientId,
        visit_date: visitDate,
        chief_complaint: chiefComplaint,
        status: "waiting",
      })
      .select("id, visit_date, status, chief_complaint")
      .single()
    if (error) throw error
    return data
  }
}
