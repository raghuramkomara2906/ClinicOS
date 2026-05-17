import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const visitId = searchParams.get("visitId")

  if (!visitId) {
    return NextResponse.json({ error: "visitId is required" }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from("clinical_notes")
    .select("*")
    .eq("visit_id", visitId)
    .order("created_at", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ notes: data })
}
