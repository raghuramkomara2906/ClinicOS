import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { role } = await req.json()

    if (!role) {
      return NextResponse.json({ error: "role is required" }, { status: 400 })
    }

    const [{ error: profileError }, { error: metaError }] = await Promise.all([
      supabaseAdmin.from("profiles").update({ role }).eq("id", id),
      supabaseAdmin.auth.admin.updateUserById(id, { app_metadata: { role } }),
    ])

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }
    if (metaError) {
      return NextResponse.json({ error: metaError.message }, { status: 500 })
    }

    return NextResponse.json({ id, role })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ id })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
