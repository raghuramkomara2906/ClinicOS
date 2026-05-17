import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function POST(req: Request) {
  // Verify platform admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.app_metadata?.platform_admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  const { name, slug, address, phone, email, adminName, adminEmail, adminPassword } = body

  if (!name || !slug || !adminName || !adminEmail || !adminPassword) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug) || slug.length < 3 || slug.length > 63) {
    return NextResponse.json({ error: "Invalid slug format" }, { status: 400 })
  }

  // Check slug uniqueness
  const { data: existing } = await supabaseAdmin
    .from("clinics")
    .select("id")
    .eq("slug", slug)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ error: "Slug already taken" }, { status: 409 })
  }

  // Create clinic record
  const { data: clinic, error: clinicError } = await supabaseAdmin
    .from("clinics")
    .insert({ name, slug, address: address ?? null, phone: phone ?? null, email: email ?? null, is_active: true })
    .select("id, slug")
    .single()

  if (clinicError || !clinic) {
    return NextResponse.json({ error: clinicError?.message ?? "Failed to create clinic" }, { status: 500 })
  }

  // Create admin auth user
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    user_metadata: { full_name: adminName },
  })

  if (authError || !authData.user) {
    // Roll back clinic
    await supabaseAdmin.from("clinics").delete().eq("id", clinic.id)
    return NextResponse.json({ error: authError?.message ?? "Failed to create admin user" }, { status: 500 })
  }

  const adminUser = authData.user

  // Create profile with clinic_id and admin role
  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .insert({
      id: adminUser.id,
      clinic_id: clinic.id,
      full_name: adminName,
      role: "admin",
    })

  if (profileError) {
    // Roll back clinic and auth user
    await supabaseAdmin.auth.admin.deleteUser(adminUser.id)
    await supabaseAdmin.from("clinics").delete().eq("id", clinic.id)
    return NextResponse.json({ error: profileError.message }, { status: 500 })
  }

  const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/${slug}/staff/login`
  return NextResponse.json({ clinicId: clinic.id, slug: clinic.slug, loginUrl }, { status: 201 })
}
