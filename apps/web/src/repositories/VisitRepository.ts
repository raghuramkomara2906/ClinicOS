import { SupabaseClient } from "@supabase/supabase-js"
import type { VisitInsert, VisitStatus } from "@/modules/visits/types"

export class VisitRepository {
  constructor(private db: SupabaseClient) {}

  async findByClinic(clinicId: string, filters?: { status?: VisitStatus; patientId?: string }) {
    let query = this.db
      .from("visits")
      .select("*, patients(id, full_name, date_of_birth, gender, allergies, chronic_conditions)")
      .eq("clinic_id", clinicId)
      .order("created_at", { ascending: false })

    if (filters?.status) query = query.eq("status", filters.status)
    if (filters?.patientId) query = query.eq("patient_id", filters.patientId)

    const { data, error } = await query
    if (error) throw error
    return data
  }

  async findByClinicAndDate(clinicId: string, date: string) {
    const { data, error } = await this.db
      .from("visits")
      .select("id, status, chief_complaint, visit_date, patients(full_name)")
      .eq("clinic_id", clinicId)
      .eq("visit_date", date)
      .order("created_at", { ascending: true })
    if (error) throw error
    return data
  }

  async findById(id: string) {
    const { data, error } = await this.db
      .from("visits")
      .select("*, patients(id, full_name, date_of_birth, gender, allergies, chronic_conditions)")
      .eq("id", id)
      .single()
    if (error) throw error
    return data
  }

  async findByPatient(patientId: string) {
    const { data, error } = await this.db
      .from("visits")
      .select("id, visit_date, status, chief_complaint")
      .eq("patient_id", patientId)
      .order("visit_date", { ascending: false })
    if (error) throw error
    return data
  }

  async create(visit: VisitInsert) {
    const { data, error } = await this.db
      .from("visits")
      .insert(visit)
      .select()
      .single()
    if (error) throw error
    return data
  }

  async updateStatus(id: string, status: VisitStatus) {
    const { data, error } = await this.db
      .from("visits")
      .update({ status })
      .eq("id", id)
      .select()
      .single()
    if (error) throw error
    return data
  }

  async updateChiefComplaint(id: string, chiefComplaint: string) {
    const { error } = await this.db
      .from("visits")
      .update({ chief_complaint: chiefComplaint })
      .eq("id", id)
    if (error) throw error
  }
}
