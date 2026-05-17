import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { TenantService } from "@/services/TenantService"

export async function POST(req: Request) {
  try {
    const { email, password, fullName, clinicSlug, dateOfBirth, phone, gender } = await req.json()

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      )
    }

    const clinic = clinicSlug
      ? await TenantService.getBySlug(clinicSlug)
      : await TenantService.getDefault()

    if (!clinic) {
      return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })
    }

    // Check if email already registered at this clinic
    const { data: existing } = await supabaseAdmin
      .from("patients")
      .select("id")
      .eq("email", email)
      .eq("clinic_id", clinic.id)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      )
    }

    // Create auth user (email confirmed immediately for patient self-signup)
    const { data, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: "patient" },
    })

    if (createError || !data.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Failed to create account" },
        { status: 400 }
      )
    }

    // Create patient record
    const { data: patient, error: patientError } = await supabaseAdmin
      .from("patients")
      .insert({
        clinic_id: clinic.id,
        full_name: fullName,
        email,
        phone: phone || null,
        date_of_birth: dateOfBirth || null,
        gender: gender || null,
      })
      .select("id")
      .single()

    if (patientError) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id)
      return NextResponse.json({ error: patientError.message }, { status: 500 })
    }

    // Create profile
    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: data.user.id,
      clinic_id: clinic.id,
      full_name: fullName,
      role: "patient",
      patient_id: patient.id,
    })

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id)
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
