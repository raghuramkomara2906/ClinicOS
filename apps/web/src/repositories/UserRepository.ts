import { SupabaseClient } from "@supabase/supabase-js"
import { supabaseAdmin } from "@/lib/supabase/admin"

export class UserRepository {
  constructor(private db: SupabaseClient) {}

  async findProfileById(userId: string) {
    const { data, error } = await this.db
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()
    if (error) throw error
    return data
  }

  async findProfileByClinic(clinicId: string) {
    const { data, error } = await this.db
      .from("profiles")
      .select("role")
      .eq("clinic_id", clinicId)
    if (error) throw error
    return data
  }

  async updateRole(userId: string, role: string) {
    const { error } = await this.db
      .from("profiles")
      .update({ role })
      .eq("id", userId)
    if (error) throw error
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      app_metadata: { role },
    })
  }

  async createProfile(profile: {
    id: string
    clinic_id: string
    full_name: string
    role: string
    patient_id: string | null
  }) {
    const { error } = await this.db.from("profiles").insert(profile)
    if (error) throw error
  }

  // Auth operations always use admin client
  async listAuthUsers() {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers()
    if (error) throw error
    return data.users
  }

  async deleteAuthUser(userId: string) {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
    if (error) throw error
  }

  async createAuthUser(params: {
    email: string
    password: string
    role: string
  }) {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: params.email,
      password: params.password,
      email_confirm: true,
      app_metadata: { role: params.role },
    })
    if (error) throw error
    return data.user
  }
}
