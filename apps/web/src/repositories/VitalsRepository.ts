import { SupabaseClient } from "@supabase/supabase-js"
import type { VitalsInsert } from "@/modules/visits/types"

export class VitalsRepository {
  constructor(private db: SupabaseClient) {}

  async findLatestByVisit(visitId: string) {
    const { data, error } = await this.db
      .from("vitals")
      .select("*")
      .eq("visit_id", visitId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw error
    return data
  }

  async create(vitals: VitalsInsert) {
    const { data, error } = await this.db
      .from("vitals")
      .insert(vitals)
      .select()
      .single()
    if (error) throw error
    return data
  }
}
