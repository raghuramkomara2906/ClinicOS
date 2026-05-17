import { supabaseAdmin } from "@/lib/supabase/admin"
import { VisitRepository } from "@/repositories/VisitRepository"
import { VitalsRepository } from "@/repositories/VitalsRepository"
import type { VisitStatus } from "@/modules/visits/types"
import type { CreateVisitInput, CreateVitalsInput } from "@/modules/visits/validators"

export class VisitService {
  private visits: VisitRepository
  private vitals: VitalsRepository

  constructor(private clinicId: string) {
    this.visits = new VisitRepository(supabaseAdmin)
    this.vitals = new VitalsRepository(supabaseAdmin)
  }

  async listVisits(filters?: { status?: VisitStatus; patientId?: string }) {
    return this.visits.findByClinic(this.clinicId, filters)
  }

  async getTodaysVisits() {
    const today = new Date().toISOString().split("T")[0]
    return this.visits.findByClinicAndDate(this.clinicId, today)
  }

  async getVisit(id: string) {
    return this.visits.findById(id)
  }

  async createVisit(input: CreateVisitInput) {
    return this.visits.create({
      clinic_id: input.clinicId ?? this.clinicId,
      patient_id: input.patientId,
      chief_complaint: input.chiefComplaint ?? null,
      visit_date: input.visitDate ?? new Date().toISOString().split("T")[0],
      status: "waiting",
    })
  }

  async updateStatus(id: string, status: VisitStatus) {
    return this.visits.updateStatus(id, status)
  }

  async saveVitals(input: CreateVitalsInput) {
    const vitals = await this.vitals.create({
      visit_id: input.visitId,
      blood_pressure_sys: input.bloodPressureSys ?? null,
      blood_pressure_dia: input.bloodPressureDia ?? null,
      heart_rate: input.heartRate ?? null,
      temperature_c: input.temperatureC ?? null,
      oxygen_saturation: input.oxygenSaturation ?? null,
      chief_complaint: input.chiefComplaint ?? null,
    })
    if (input.chiefComplaint) {
      await this.visits.updateChiefComplaint(input.visitId, input.chiefComplaint)
    }
    return vitals
  }

  async getLatestVitals(visitId: string) {
    return this.vitals.findLatestByVisit(visitId)
  }
}
