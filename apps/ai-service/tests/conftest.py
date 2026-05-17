import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch


@pytest.fixture
def client():
    """FastAPI test client with a mocked LLM so no real API calls are made."""
    mock_soap = '{"subjective":"Patient reports headache","objective":"BP 120/80, HR 72","assessment":"Tension headache","plan":"Ibuprofen 400mg, rest","fullNote":"Patient presents with tension headache. Vitals stable. Plan: Ibuprofen 400mg and rest."}'

    with patch("app.services.note_service.call_llm", return_value=mock_soap):
        from app.main import app
        yield TestClient(app)


@pytest.fixture
def mock_llm_raw():
    """Patch call_llm with a plain-text response (non-JSON) to test fallback."""
    plain = "This is a plain text note without JSON structure."
    with patch("app.services.llm_provider.call_llm", return_value=plain):
        yield plain
