from pydantic import BaseModel
from typing import Optional, List

# Job Schemas
class JobBase(BaseModel):
    title: str
    department: str
    description: str
    requirements: str

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: str
    class Config:
        from_attributes = True

# Candidate Schemas
class CandidateBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    job_id: str

class CandidateCreate(CandidateBase):
    resume_text: str

class CandidateResponse(CandidateBase):
    id: str
    match_score: Optional[float] = None
    screening_summary: Optional[str] = None
    class Config:
        from_attributes = True
