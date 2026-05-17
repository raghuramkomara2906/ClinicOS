from fastapi import APIRouter, HTTPException
from app.schemas.note_schema import GenerateNoteRequest
from app.services.note_service import generate_note

router = APIRouter()


@router.post("/generate-note")
def generate_note_endpoint(payload: GenerateNoteRequest):
    try:
        return generate_note(payload)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))