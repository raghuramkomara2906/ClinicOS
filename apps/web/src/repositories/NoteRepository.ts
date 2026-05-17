import { SupabaseClient } from "@supabase/supabase-js"
import type { ClinicalNoteInsert } from "@/modules/notes/types"

export class NoteRepository {
  constructor(private db: SupabaseClient) {}

  async findByVisit(visitId: string) {
    const { data, error } = await this.db
      .from("clinical_notes")
      .select("*")
      .eq("visit_id", visitId)
      .order("created_at", { ascending: false })
    if (error) throw error
    return data
  }

  async findLatestByVisit(visitId: string) {
    const { data, error } = await this.db
      .from("clinical_notes")
      .select("assessment, plan")
      .eq("visit_id", visitId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw error
    return data
  }

  async create(note: ClinicalNoteInsert) {
    const { data, error } = await this.db
      .from("clinical_notes")
      .insert(note)
      .select()
      .single()
    if (error) throw error
    return data
  }
}
