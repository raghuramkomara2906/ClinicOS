import { NextResponse } from "next/server"
import { TenantService } from "@/services/TenantService"
import { VisitService } from "@/services/VisitService"
import { createVitalsSchema } from "@/lib/validators/vitals"

async function defaultService(): Promise<VisitService> {
  const clinic = await TenantService.getDefault()
  if (!clinic) throw new Error("No active clinic")
  return new VisitService(clinic.id)
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const visitId = searchParams.get("visitId")
  if (!visitId) return NextResponse.json({ error: "visitId is required" }, { status: 400 })

  try {
    const vitals = await (await defaultService()).getLatestVitals(visitId)
    return NextResponse.json({ vitals })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = createVitalsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 400 })
    }
    const vitals = await (await defaultService()).saveVitals(parsed.data)
    return NextResponse.json({ vitals }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 })
  }
}
