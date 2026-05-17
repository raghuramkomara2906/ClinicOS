import { SupabaseClient } from "@supabase/supabase-js"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { AppointmentRepository } from "@/repositories/AppointmentRepository"
import { UserRepository } from "@/repositories/UserRepository"

export class AppointmentService {
  private appointments: AppointmentRepository
  private users: UserRepository

  constructor(
    private clinicId: string,
    userClient: SupabaseClient,
  ) {
    this.appointments = new AppointmentRepository(supabaseAdmin)
    this.users = new UserRepository(userClient)
  }

  async getPatientAppointments(userId: string) {
    const profile = await this.users.findProfileById(userId)
    if (!profile?.patient_id) return []
    return this.appointments.findByPatient(profile.patient_id)
  }

  async bookAppointment(userId: string, visitDate: string, chiefComplaint: string) {
    const profile = await this.users.findProfileById(userId)
    if (!profile?.patient_id) {
      throw new Error("No patient record linked to this account")
    }
    return this.appointments.create(this.clinicId, profile.patient_id, visitDate, chiefComplaint)
  }
}
