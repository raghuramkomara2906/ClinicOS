from app.schemas.note_schema import GenerateNoteRequest, VitalsInput, PatientContextInput
from app.prompts.note_prompt import build_note_prompt


def _make_payload(**kwargs) -> GenerateNoteRequest:
    return GenerateNoteRequest(**kwargs)


def test_prompt_contains_raw_input():
    payload = _make_payload(rawInput="Patient has persistent cough for 3 days")
    prompt = build_note_prompt(payload)
    assert "persistent cough" in prompt


def test_prompt_contains_vitals_when_provided():
    payload = _make_payload(
        rawInput="Chest pain",
        vitals=VitalsInput(heartRate=95, bloodPressureSys=140, bloodPressureDia=90),
    )
    prompt = build_note_prompt(payload)
    assert "heart_rate" in prompt or "heartRate" in prompt or "95" in prompt


def test_prompt_contains_patient_context():
    payload = _make_payload(
        rawInput="Routine check",
        patientContext=PatientContextInput(fullName="Jane Doe", age=45, chronicConditions="Hypertension"),
    )
    prompt = build_note_prompt(payload)
    assert "Jane Doe" in prompt or "Hypertension" in prompt


def test_prompt_instructs_json_output():
    payload = _make_payload(rawInput="Sore throat")
    prompt = build_note_prompt(payload)
    assert "JSON" in prompt or "json" in prompt


def test_prompt_without_vitals_or_context():
    payload = _make_payload(rawInput="Follow-up visit")
    prompt = build_note_prompt(payload)
    # Should not raise and should still include the raw input
    assert "Follow-up visit" in prompt


def test_prompt_includes_all_soap_fields():
    payload = _make_payload(rawInput="Test")
    prompt = build_note_prompt(payload)
    for field in ["subjective", "objective", "assessment", "plan", "fullNote"]:
        assert field in prompt
