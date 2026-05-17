import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { TenantService } from "@/services/TenantService"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("patient_id")
    .eq("id", user.id)
    .single()

  if (!profile?.patient_id) return NextResponse.json([])

  const { data: visits, error } = await supabaseAdmin
    .from("visits")
    .select("id, visit_date, status, chief_complaint")
    .eq("patient_id", profile.patient_id)
    .order("visit_date", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(visits ?? [])
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("patient_id")
    .eq("id", user.id)
    .single()

  if (!profile?.patient_id) {
    return NextResponse.json({ error: "No patient record linked to this account" }, { status: 400 })
  }

  const { visitDate, chiefComplaint, clinicSlug } = await req.json()
  if (!visitDate || !chiefComplaint) {
    return NextResponse.json({ error: "Date and reason are required" }, { status: 400 })
  }

  const clinic = clinicSlug
    ? await TenantService.getBySlug(clinicSlug)
    : await TenantService.getDefault()

  if (!clinic) return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })

  const { data: visit, error } = await supabaseAdmin
    .from("visits")
    .insert({
      clinic_id: clinic.id,
      patient_id: profile.patient_id,
      visit_date: visitDate,
      chief_complaint: chiefComplaint,
      status: "waiting",
    })
    .select("id, visit_date, status, chief_complaint")
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(visit, { status: 201 })
}
