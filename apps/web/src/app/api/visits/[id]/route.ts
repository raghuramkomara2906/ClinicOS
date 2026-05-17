import { NextResponse } from "next/server"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"
import { updateVisitStatusSchema } from "@/lib/validators/visit"

async function defaultService(): Promise<VisitService> {
  const clinic = await TenantService.getDefault()
  if (!clinic) throw new Error("No active clinic")
  return new VisitService(clinic.id)
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const visit = await (await defaultService()).getVisit(id)
    if (!visit) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json({ visit })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await req.json()
    const parsed = updateVisitStatusSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 400 })
    }
    const visit = await (await defaultService()).updateStatus(id, parsed.data.status)
    return NextResponse.json({ visit })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 })
  }
}
