import json
from app.prompts.note_prompt import build_note_prompt
from app.services.llm_provider import call_llm


def generate_note(payload):
    prompt = build_note_prompt(payload)
    raw = call_llm(prompt)

    try:
        data = json.loads(raw)
        return {
            "subjective": data.get("subjective", ""),
            "objective": data.get("objective", ""),
            "assessment": data.get("assessment", ""),
            "plan": data.get("plan", ""),
            "fullNote": data.get("fullNote", raw),
        }
    except (json.JSONDecodeError, AttributeError):
        return {
            "subjective": "",
            "objective": "",
            "assessment": "",
            "plan": "",
            "fullNote": raw,
        }
