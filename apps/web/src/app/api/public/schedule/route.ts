import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { TenantService } from "@/services/TenantService"

export async function POST(req: Request) {
  try {
    const { fullName, email, phone, visitDate, chiefComplaint, clinicSlug } = await req.json()

    if (!fullName || !visitDate || !chiefComplaint) {
      return NextResponse.json(
        { error: "Name, date and reason are required" },
        { status: 400 }
      )
    }

    const clinic = clinicSlug
      ? await TenantService.getBySlug(clinicSlug)
      : await TenantService.getDefault()

    if (!clinic) {
      return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })
    }

    // Find or create patient by email
    let patientId: string

    if (email) {
      const { data: existing } = await supabaseAdmin
        .from("patients")
        .select("id")
        .eq("email", email)
        .eq("clinic_id", clinic.id)
        .single()

      if (existing) {
        patientId = existing.id
      } else {
        const { data: created, error } = await supabaseAdmin
          .from("patients")
          .insert({ clinic_id: clinic.id, full_name: fullName, email, phone: phone || null })
          .select("id")
          .single()
        if (error) throw error
        patientId = created.id
      }
    } else {
      const { data: created, error } = await supabaseAdmin
        .from("patients")
        .insert({ clinic_id: clinic.id, full_name: fullName, phone: phone || null })
        .select("id")
        .single()
      if (error) throw error
      patientId = created.id
    }

    const { error: visitError } = await supabaseAdmin.from("visits").insert({
      clinic_id: clinic.id,
      patient_id: patientId,
      visit_date: visitDate,
      chief_complaint: chiefComplaint,
      status: "waiting",
    })

    if (visitError) throw visitError

    return NextResponse.json({ success: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to schedule appointment" }, { status: 500 })
  }
}
