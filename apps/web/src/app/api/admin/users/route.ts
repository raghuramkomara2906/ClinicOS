import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

async function getCallerClinicId(): Promise<string | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("clinic_id")
    .eq("id", user.id)
    .single()

  return profile?.clinic_id ?? null
}

export async function GET() {
  const clinicId = await getCallerClinicId()
  if (!clinicId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profiles } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, role")
    .eq("clinic_id", clinicId)

  const profileMap = new Map(
    (profiles ?? []).map((p: { id: string; full_name: string; role: string }) => [p.id, p])
  )

  const ids = Array.from(profileMap.keys())
  if (ids.length === 0) return NextResponse.json([])

  const { data: authData } = await supabaseAdmin.auth.admin.listUsers()
  const users = (authData?.users ?? [])
    .filter((u) => profileMap.has(u.id))
    .map((u) => {
      const profile = profileMap.get(u.id) as { full_name: string; role: string } | undefined
      return {
        id: u.id,
        email: u.email ?? "",
        fullName: profile?.full_name ?? null,
        role: profile?.role ?? null,
        createdAt: u.created_at,
      }
    })

  return NextResponse.json(users)
}

export async function POST(req: Request) {
  try {
    const clinicId = await getCallerClinicId()
    if (!clinicId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { email, password, fullName, role, dateOfBirth, gender, phone } = body

    if (!email || !password || !fullName || !role) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const { data, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
    })

    if (createError || !data.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Failed to create user" },
        { status: 400 }
      )
    }

    let patientId: string | null = null

    if (role === "patient") {
      const { data: patient, error: patientError } = await supabaseAdmin
        .from("patients")
        .insert({
          clinic_id: clinicId,
          full_name: fullName,
          email,
          date_of_birth: dateOfBirth || null,
          gender: gender || null,
          phone: phone || null,
        })
        .select("id")
        .single()

      if (patientError) {
        await supabaseAdmin.auth.admin.deleteUser(data.user.id)
        return NextResponse.json({ error: patientError.message }, { status: 500 })
      }
      patientId = patient.id
    }

    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: data.user.id,
      clinic_id: clinicId,
      full_name: fullName,
      role,
      patient_id: patientId,
    })

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id)
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    return NextResponse.json({ id: data.user.id, email, fullName, role }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
