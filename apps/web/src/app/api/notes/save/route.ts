import { NextResponse } from "next/server"
import { ClinicalNoteService } from "@/services/ClinicalNoteService"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { visitId, authoredBy, rawInput, subjective, objective, assessment, plan, fullNote } = body

    if (!visitId || !rawInput) {
      return NextResponse.json({ error: "visitId and rawInput are required" }, { status: 400 })
    }

    const noteService = new ClinicalNoteService()
    const note = await noteService.saveNote({
      visitId,
      authoredBy: authoredBy ?? null,
      rawInput,
      subjective,
      objective,
      assessment,
      plan,
      fullNote,
    })

    return NextResponse.json({ success: true, note })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
