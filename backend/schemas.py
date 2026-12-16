import re
from datetime import date
from typing import Literal
from pydantic import BaseModel, field_validator

ALLOWED_GENDERS = ["Male", "Female", "Other"]
ALLOWED_WARDS = ["General Ward", "ICU", "Emergency", "Private Room", "Pediatric Ward"]
ALLOWED_DEPARTMENTS = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine"]
ALLOWED_DOCTORS = [
    "Dr. Ananya Rao",
    "Dr. Vikram Nair",
    "Dr. Meera Kulkarni",
    "Dr. Rohan Deshmukh",
    "Dr. Siddharth Menon",
]

class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: date
    status: Literal["Admitted", "Discharged"] = "Admitted"

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Name is required.")
        if not re.fullmatch(r"[A-Za-z\s]+", cleaned):
            raise ValueError("Name must contain letters and spaces only.")
        return cleaned

    @field_validator("age")
    @classmethod
    def validate_age(cls, v: int) -> int:
        if v < 0 or v > 120:
            raise ValueError("Age must be a number between 0 and 120.")
        return v

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, v: str) -> str:
        if v not in ALLOWED_GENDERS:
            raise ValueError(f"Gender must be one of: {', '.join(ALLOWED_GENDERS)}.")
        return v

    @field_validator("ward")
    @classmethod
    def validate_ward(cls, v: str) -> str:
        if v not in ALLOWED_WARDS:
            raise ValueError(f"Ward must be one of: {', '.join(ALLOWED_WARDS)}.")
        return v

    @field_validator("department")
    @classmethod
    def validate_department(cls, v: str) -> str:
        if v not in ALLOWED_DEPARTMENTS:
            raise ValueError(f"Department must be one of: {', '.join(ALLOWED_DEPARTMENTS)}.")
        return v

    @field_validator("doctor")
    @classmethod
    def validate_doctor(cls, v: str) -> str:
        if v not in ALLOWED_DOCTORS:
            raise ValueError(f"Doctor must be one of: {', '.join(ALLOWED_DOCTORS)}.")
        return v

    @field_validator("admission_date")
    @classmethod
    def validate_admission_date(cls, v: date) -> date:
        if v > date.today():
            raise ValueError("Admission date cannot be in the future.")
        return v

class PatientCreate(PatientBase):
    pass

class PatientUpdate(PatientBase):
    pass

class PatientResponse(PatientBase):
    id: int

    class Config:
        from_attributes = True
