def build_note_prompt(payload) -> str:
    vitals = payload.vitals.model_dump() if payload.vitals else {}
    patient = payload.patientContext.model_dump() if payload.patientContext else {}

    return f"""You are a clinical documentation assistant. Generate a structured SOAP note from the information below.

Doctor input / findings:
{payload.rawInput}

Vitals:
{vitals}

Patient context:
{patient}

Respond ONLY with a JSON object (no markdown, no code fences) in this exact shape:
{{
  "subjective": "...",
  "objective": "...",
  "assessment": "...",
  "plan": "...",
  "fullNote": "..."
}}

Rules:
- subjective: what the patient reported (symptoms, duration, history)
- objective: measurable findings (vitals, exam results)
- assessment: clinical impression / differential diagnosis
- plan: treatment, referrals, follow-up
- fullNote: a clean prose version combining all four sections, suitable for the medical record
"""
