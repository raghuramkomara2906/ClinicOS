import { NextResponse } from "next/server"
import { TenantService } from "@/services/TenantService"
import { PatientService } from "@/services/PatientService"
import { createPatientSchema } from "@/lib/validators/patients"

async function getService(slug?: string | null): Promise<PatientService | null> {
  const clinic = slug
    ? await TenantService.getBySlug(slug)
    : await TenantService.getDefault()
  return clinic ? new PatientService(clinic.id) : null
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const service = await getService(searchParams.get("clinicSlug"))
  if (!service) return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })

  try {
    const patients = await service.listPatients()
    return NextResponse.json({ patients })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = createPatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 400 })
    }
    const service = await getService(body.clinicSlug ?? null)
    if (!service) return NextResponse.json({ error: "Unknown clinic" }, { status: 404 })
    const patient = await service.createPatient(parsed.data)
    return NextResponse.json({ patient }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 })
  }
}
