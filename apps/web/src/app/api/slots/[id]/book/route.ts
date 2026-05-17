import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: slotId } = await params

  // Verify patient auth (supports both cookie and Bearer token)
  const authHeader = req.headers.get("authorization")
  let userId: string | null = null

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7)
    const { data } = await supabaseAdmin.auth.getUser(token)
    userId = data.user?.id ?? null
  } else {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    userId = data.user?.id ?? null
  }

  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { chiefComplaint, clinicId, patientId } = body

  if (!clinicId || !patientId) {
    return NextResponse.json({ error: "clinicId and patientId are required" }, { status: 400 })
  }

  // Atomically: check slot is still free, create visit, mark slot booked
  const { data: slot, error: slotErr } = await supabaseAdmin
    .from("clinic_slots")
    .select("id, slot_date, slot_time, is_booked, clinic_id")
    .eq("id", slotId)
    .single()

  if (slotErr || !slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 })
  if (slot.is_booked) return NextResponse.json({ error: "Slot is no longer available" }, { status: 409 })
  if (slot.clinic_id !== clinicId) return NextResponse.json({ error: "Slot does not belong to this clinic" }, { status: 400 })

  // Create visit
  const { data: visit, error: visitErr } = await supabaseAdmin
    .from("visits")
    .insert({
      clinic_id: clinicId,
      patient_id: patientId,
      slot_id: slotId,
      visit_date: slot.slot_date,
      status: "waiting",
      chief_complaint: chiefComplaint ?? null,
    })
    .select()
    .single()

  if (visitErr || !visit) {
    return NextResponse.json({ error: "Failed to create visit" }, { status: 500 })
  }

  // Mark slot booked
  await supabaseAdmin
    .from("clinic_slots")
    .update({ is_booked: true, visit_id: visit.id })
    .eq("id", slotId)

  return NextResponse.json({ appointment: { id: visit.id, visit_date: visit.visit_date, status: visit.status, chief_complaint: visit.chief_complaint, slot_id: slotId, slot_time: slot.slot_time } }, { status: 201 })
}
