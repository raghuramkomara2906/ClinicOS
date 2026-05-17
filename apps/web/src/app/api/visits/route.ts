import { NextResponse } from "next/server"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"
import { createVisitSchema } from "@/lib/validators/visit"
import type { VisitStatus } from "@/modules/visits/types"

async function resolveClinicId(slug?: string | null): Promise<string | null> {
  if (slug) return (await TenantService.getBySlug(slug))?.id ?? null
  return (await TenantService.getDefault())?.id ?? null
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const clinicId = await resolveClinicId(searchParams.get("clinicSlug"))
  if (!clinicId) return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })

  const status = searchParams.get("status") as VisitStatus | null
  const patientId = searchParams.get("patientId") ?? undefined

  try {
    const visitService = new VisitService(clinicId)
    const visits = await visitService.listVisits({ status: status ?? undefined, patientId })
    return NextResponse.json({ visits })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = createVisitSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 400 })
    }

    const { patientId, clinicId: bodyClinicId, chiefComplaint, visitDate } = parsed.data
    const clinicId = bodyClinicId ?? await resolveClinicId(null)
    if (!clinicId) return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })

    const visitService = new VisitService(clinicId)
    const visit = await visitService.createVisit({ patientId, clinicId, chiefComplaint, visitDate })
    return NextResponse.json({ visit }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 })
  }
}
