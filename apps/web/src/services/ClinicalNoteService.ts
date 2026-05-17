import { supabaseAdmin } from "@/lib/supabase/admin"
import { NoteRepository } from "@/repositories/NoteRepository"
import { generateClinicalNote, type GenerateClinicalNoteInput } from "@/lib/ai/client"

export class ClinicalNoteService {
  private repo: NoteRepository

  constructor() {
    this.repo = new NoteRepository(supabaseAdmin)
  }

  async getNotesForVisit(visitId: string) {
    return this.repo.findByVisit(visitId)
  }

  async getLatestNoteForVisit(visitId: string) {
    return this.repo.findLatestByVisit(visitId)
  }

  async generateNote(input: GenerateClinicalNoteInput) {
    return generateClinicalNote(input)
  }

  async saveNote(params: {
    visitId: string
    authoredBy?: string | null
    rawInput: string
    subjective?: string
    objective?: string
    assessment?: string
    plan?: string
    fullNote?: string
  }) {
    return this.repo.create({
      visit_id: params.visitId,
      authored_by: params.authoredBy ?? null,
      raw_input: params.rawInput,
      subjective: params.subjective ?? null,
      objective: params.objective ?? null,
      assessment: params.assessment ?? null,
      plan: params.plan ?? null,
      full_note: params.fullNote ?? null,
      ai_model_version: "claude-opus-4-7",
    })
  }
}
