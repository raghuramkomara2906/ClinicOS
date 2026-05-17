import { supabaseAdmin } from "@/lib/supabase/admin"
import { UserRepository } from "@/repositories/UserRepository"
import { PatientRepository } from "@/repositories/PatientRepository"

export class AdminService {
  private users: UserRepository
  private patients: PatientRepository

  constructor(private clinicId: string) {
    this.users = new UserRepository(supabaseAdmin)
    this.patients = new PatientRepository(supabaseAdmin)
  }

  async listUsers() {
    const [authUsers, profiles] = await Promise.all([
      this.users.listAuthUsers(),
      this.users.findProfileByClinic(this.clinicId),
    ])

    const profileMap = new Map(
      (profiles ?? []).map((p: { id?: string; role: string }) => [(p as { id: string; role: string }).id, p])
    )

    return authUsers.map((u) => {
      const profile = profileMap.get(u.id) as { full_name?: string; role?: string } | undefined
      return {
        id: u.id,
        email: u.email ?? "",
        fullName: profile?.full_name ?? null,
        role: profile?.role ?? null,
        createdAt: u.created_at,
      }
    })
  }

  async createStaffUser(params: {
    email: string
    password: string
    fullName: string
    role: string
    dateOfBirth?: string
    gender?: string
    phone?: string
  }) {
    const authUser = await this.users.createAuthUser({
      email: params.email,
      password: params.password,
      role: params.role,
    })

    let patientId: string | null = null

    if (params.role === "patient") {
      const patient = await this.patients.create({
        clinic_id: this.clinicId,
        full_name: params.fullName,
        email: params.email,
        date_of_birth: params.dateOfBirth ?? null,
        gender: (params.gender as "male" | "female" | "other" | "prefer_not_to_say") ?? null,
        phone: params.phone ?? null,
        preferred_language: "en",
        allergies: null,
        chronic_conditions: null,
      })
      patientId = patient.id
    }

    await this.users.createProfile({
      id: authUser!.id,
      clinic_id: this.clinicId,
      full_name: params.fullName,
      role: params.role,
      patient_id: patientId,
    })

    return { id: authUser!.id, email: params.email, fullName: params.fullName, role: params.role }
  }

  async updateUserRole(userId: string, role: string) {
    await this.users.updateRole(userId, role)
  }

  async deleteUser(userId: string) {
    await this.users.deleteAuthUser(userId)
  }

  async getRoleCounts() {
    const profiles = await this.users.findProfileByClinic(this.clinicId)
    return (profiles ?? []).reduce<Record<string, number>>((acc, p) => {
      if (p.role) acc[p.role] = (acc[p.role] ?? 0) + 1
      return acc
    }, {})
  }
}
