import { NextResponse } from "next/server"
import { generateClinicalNote } from "@/lib/ai/client"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const result = await generateClinicalNote(body)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Generate note error:", error)
    return NextResponse.json(
      { error: "Failed to generate note" },
      { status: 500 }
    )
  }
}