export type ClinicalNote = {
  id: string
  visit_id: string
  authored_by: string | null
  raw_input: string
  subjective: string | null
  objective: string | null
  assessment: string | null
  plan: string | null
  full_note: string | null
  ai_model_version: string | null
  created_at: string
}

export type ClinicalNoteInsert = Omit<ClinicalNote, "id" | "created_at">

export type GeneratedNote = {
  subjective: string
  objective: string
  assessment: string
  plan: string
  fullNote: string
}
