import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: newSlotId } = await params

  const authHeader = req.headers.get("authorization")
  let userId: string | null = null

  if (authHeader?.startsWith("Bearer ")) {
    const { data } = await supabaseAdmin.auth.getUser(authHeader.slice(7))
    userId = data.user?.id ?? null
  } else {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    userId = data.user?.id ?? null
  }

  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { visitId } = await req.json()
  if (!visitId) return NextResponse.json({ error: "visitId is required" }, { status: 400 })

  // Check new slot is available
  const { data: newSlot } = await supabaseAdmin
    .from("clinic_slots")
    .select("id, slot_date, slot_time, is_booked")
    .eq("id", newSlotId)
    .single()

  if (!newSlot) return NextResponse.json({ error: "Slot not found" }, { status: 404 })
  if (newSlot.is_booked) return NextResponse.json({ error: "Slot is no longer available" }, { status: 409 })

  // Get old slot from visit
  const { data: visit } = await supabaseAdmin
    .from("visits")
    .select("id, slot_id")
    .eq("id", visitId)
    .single()

  if (!visit) return NextResponse.json({ error: "Visit not found" }, { status: 404 })

  // Free old slot
  if (visit.slot_id) {
    await supabaseAdmin
      .from("clinic_slots")
      .update({ is_booked: false, visit_id: null })
      .eq("id", visit.slot_id)
  }

  // Update visit to new slot
  await supabaseAdmin
    .from("visits")
    .update({ slot_id: newSlotId, visit_date: newSlot.slot_date })
    .eq("id", visitId)

  // Mark new slot booked
  await supabaseAdmin
    .from("clinic_slots")
    .update({ is_booked: true, visit_id: visitId })
    .eq("id", newSlotId)

  return NextResponse.json({ success: true, slot_date: newSlot.slot_date, slot_time: newSlot.slot_time })
}
