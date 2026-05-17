from pydantic import BaseModel
from typing import Optional

class VitalsInput(BaseModel):
    bloodPressureSys: Optional[int] = None
    bloodPressureDia: Optional[int] = None
    heartRate: Optional[int] = None
    temperatureC: Optional[float] = None
    oxygenSaturation: Optional[int] = None
    chiefComplaint: Optional[str] = None

class PatientContextInput(BaseModel):
    fullName: Optional[str] = None
    age: Optional[int] = None
    allergies: Optional[str] = None
    chronicConditions: Optional[str] = None

class GenerateNoteRequest(BaseModel):
    rawInput: str
    vitals: Optional[VitalsInput] = None
    patientContext: Optional[PatientContextInput] = None