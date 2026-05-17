import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const { data: patient, error: patientError } = await supabaseAdmin
    .from("patients")
    .select("*")
    .eq("id", id)
    .single()

  if (patientError) {
    return NextResponse.json({ error: patientError.message }, { status: 404 })
  }

  const { data: visits, error: visitsError } = await supabaseAdmin
    .from("visits")
    .select("*")
    .eq("patient_id", id)
    .order("created_at", { ascending: false })

  if (visitsError) {
    return NextResponse.json({ error: visitsError.message }, { status: 500 })
  }

  return NextResponse.json({ patient, visits })
}
