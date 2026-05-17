from unittest.mock import patch
import pytest


VALID_PAYLOAD = {
    "rawInput": "Patient reports persistent headache for 2 days, worse in the morning.",
    "vitals": {
        "bloodPressureSys": 130,
        "bloodPressureDia": 85,
        "heartRate": 88,
        "temperatureC": 37.1,
        "oxygenSaturation": 97,
        "chiefComplaint": "Headache",
    },
    "patientContext": {
        "fullName": "John Patient",
        "age": 42,
        "allergies": "Penicillin",
        "chronicConditions": "Hypertension",
    },
}

MOCK_SOAP = '{"subjective":"Headache 2 days","objective":"BP 130/85","assessment":"Tension headache","plan":"Ibuprofen","fullNote":"Full note here"}'


def test_generate_note_returns_soap_sections(client):
    res = client.post("/ai/generate-note", json=VALID_PAYLOAD)
    assert res.status_code == 200
    body = res.json()
    for key in ["subjective", "objective", "assessment", "plan", "fullNote"]:
        assert key in body
        assert isinstance(body[key], str)


def test_generate_note_minimal_payload(client):
    """Only rawInput is required."""
    res = client.post("/ai/generate-note", json={"rawInput": "Patient has a cough."})
    assert res.status_code == 200
    body = res.json()
    assert "fullNote" in body


def test_generate_note_missing_raw_input(client):
    res = client.post("/ai/generate-note", json={"vitals": {"heartRate": 72}})
    assert res.status_code == 422  # Pydantic validation error


def test_generate_note_empty_raw_input_still_valid(client):
    """Pydantic allows empty string for rawInput (str type)."""
    res = client.post("/ai/generate-note", json={"rawInput": ""})
    assert res.status_code == 200


def test_generate_note_falls_back_when_llm_returns_non_json(client, mock_llm_raw):
    """When LLM returns plain text (not JSON), fullNote should be the raw text."""
    with patch("app.services.note_service.call_llm", return_value=mock_llm_raw):
        res = client.post("/ai/generate-note", json={"rawInput": "Test note"})
    assert res.status_code == 200
    body = res.json()
    assert body["fullNote"] == mock_llm_raw
    assert body["subjective"] == ""


def test_generate_note_llm_error_returns_500(client):
    with patch("app.services.note_service.call_llm", side_effect=RuntimeError("API down")):
        res = client.post("/ai/generate-note", json={"rawInput": "Test"})
    assert res.status_code == 500


def test_generate_note_invalid_vitals_type(client):
    """heartRate must be int, not string."""
    payload = {**VALID_PAYLOAD, "vitals": {"heartRate": "fast"}}
    res = client.post("/ai/generate-note", json=payload)
    assert res.status_code == 422


def test_generate_note_with_partial_vitals(client):
    res = client.post("/ai/generate-note", json={
        "rawInput": "Chest discomfort",
        "vitals": {"heartRate": 105},
    })
    assert res.status_code == 200


def test_generate_note_with_partial_patient_context(client):
    res = client.post("/ai/generate-note", json={
        "rawInput": "Back pain",
        "patientContext": {"fullName": "Jane Smith"},
    })
    assert res.status_code == 200
