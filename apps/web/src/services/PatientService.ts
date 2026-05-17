import { supabaseAdmin } from "@/lib/supabase/admin"
import { PatientRepository } from "@/repositories/PatientRepository"
import type { CreatePatientInput } from "@/modules/patients/validators"

export class PatientService {
  private repo: PatientRepository

  constructor(clinicId: string) {
    this.repo = new PatientRepository(supabaseAdmin)
    this.clinicId = clinicId
  }

  private clinicId: string

  async listPatients() {
    return this.repo.findByClinic(this.clinicId)
  }

  async getPatient(id: string) {
    return this.repo.findById(id)
  }

  async createPatient(input: CreatePatientInput) {
    return this.repo.create({
      clinic_id: this.clinicId,
      full_name: input.fullName,
      date_of_birth: input.dateOfBirth || null,
      gender: input.gender ?? null,
      phone: input.phone ?? null,
      email: input.email || null,
      preferred_language: input.preferredLanguage,
      allergies: input.allergies ?? null,
      chronic_conditions: input.chronicConditions ?? null,
    })
  }

  async findOrCreateByEmail(fullName: string, email: string | undefined, phone?: string) {
    if (email) {
      const existing = await this.repo.findByEmail(email, this.clinicId)
      if (existing) return existing.id
    }
    const patient = await this.repo.create({
      clinic_id: this.clinicId,
      full_name: fullName,
      email: email ?? null,
      phone: phone ?? null,
      date_of_birth: null,
      gender: null,
      preferred_language: "en",
      allergies: null,
      chronic_conditions: null,
    })
    return patient.id
  }
}
