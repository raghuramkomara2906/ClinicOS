export type GenerateClinicalNoteInput = {
  rawInput: string
  vitals?: {
    bloodPressureSys?: number | null
    bloodPressureDia?: number | null
    heartRate?: number | null
    temperatureC?: number | null
    oxygenSaturation?: number | null
    chiefComplaint?: string | null
  }
  patientContext?: {
    fullName?: string | null
    age?: number | null
    allergies?: string | null
    chronicConditions?: string | null
  }
}

export type GenerateClinicalNoteResponse = {
  subjective: string
  objective: string
  assessment: string
  plan: string
  fullNote: string
}

export async function generateClinicalNote(
  input: GenerateClinicalNoteInput
): Promise<GenerateClinicalNoteResponse> {
  const res = await fetch(`${process.env.AI_SERVICE_URL}/ai/generate-note`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to generate clinical note")
  }

  return res.json()
}