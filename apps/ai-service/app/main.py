from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from app.routes.notes import router as notes_router

app = FastAPI(title="Clinic AI Service")


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(notes_router, prefix="/ai", tags=["AI"])