import { SupabaseClient } from "@supabase/supabase-js"
import type { PatientInsert } from "@/modules/patients/types"

export class PatientRepository {
  constructor(private db: SupabaseClient) {}

  async findByClinic(clinicId: string) {
    const { data, error } = await this.db
      .from("patients")
      .select("*")
      .eq("clinic_id", clinicId)
      .order("full_name", { ascending: true })
    if (error) throw error
    return data
  }

  async findById(id: string) {
    const { data, error } = await this.db
      .from("patients")
      .select("*, visits(*)")
      .eq("id", id)
      .single()
    if (error) throw error
    return data
  }

  async findByEmail(email: string, clinicId: string) {
    const { data } = await this.db
      .from("patients")
      .select("id")
      .eq("email", email)
      .eq("clinic_id", clinicId)
      .maybeSingle()
    return data
  }

  async create(patient: PatientInsert) {
    const { data, error } = await this.db
      .from("patients")
      .insert(patient)
      .select()
      .single()
    if (error) throw error
    return data
  }
}
