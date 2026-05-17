import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { TenantService } from "@/services/TenantService"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")

  if (!code) {
    return NextResponse.redirect(new URL("/?error=oauth_missing_code", origin))
  }

  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.user) {
    return NextResponse.redirect(new URL("/?error=oauth_failed", origin))
  }

  const user = data.user

  // Check if profile already exists
  const { data: existing } = await supabaseAdmin
    .from("profiles")
    .select("role, clinic_id")
    .eq("id", user.id)
    .single()

  if (existing) {
    // Existing user — find their clinic slug for the redirect
    const clinic = await TenantService.getById(existing.clinic_id)
    const slug = clinic?.slug
    return NextResponse.redirect(new URL(slug ? `/${slug}/portal` : "/", origin))
  }

  // New Google sign-in → register as patient at the default clinic
  const clinic = await TenantService.getDefault()
  if (!clinic) {
    return NextResponse.redirect(new URL("/?error=no_clinic", origin))
  }

  const fullName =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "Patient"

  const { data: patientRecord } = await supabaseAdmin
    .from("patients")
    .insert({
      clinic_id: clinic.id,
      full_name: fullName,
      email: user.email ?? null,
    })
    .select("id")
    .single()

  await supabaseAdmin.from("profiles").insert({
    id: user.id,
    clinic_id: clinic.id,
    full_name: fullName,
    role: "patient",
    patient_id: patientRecord?.id ?? null,
  })

  await supabaseAdmin.auth.admin.updateUserById(user.id, {
    app_metadata: { role: "patient" },
  })

  return NextResponse.redirect(new URL(`/${clinic.slug}/portal`, origin))
}
