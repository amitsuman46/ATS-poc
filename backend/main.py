import os
import json
from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import firebase_admin
from firebase_admin import credentials, firestore
from dotenv import load_dotenv

import schemas, resume_parser

load_dotenv()

app = FastAPI(title="ATS Tool API", description="AI powered applicant screening tool")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Firebase
firebase_creds_json = os.getenv("FIREBASE_CREDENTIALS")
if not firebase_creds_json:
    print("WARNING: FIREBASE_CREDENTIALS not found in .env. Database connection will fail.")
else:
    try:
        cred_dict = json.loads(firebase_creds_json)
        # Check if already initialized to safely survive uvicorn reloads under certain edge cases
        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_dict)
            firebase_admin.initialize_app(cred)
            print("Firebase initialized successfully!")
    except Exception as e:
        print(f"Failed to initialize Firebase: {e}")

def get_db():
    if not firebase_admin._apps:
        raise HTTPException(status_code=500, detail="Firebase is not properly initialized. Check FIREBASE_CREDENTIALS in .env")
    return firestore.client()

@app.get("/")
def read_root():
    return {"status": "ok", "message": "ATS API is running with Firebase Datastore"}

# Jobs endpoints
@app.post("/jobs/", response_model=schemas.JobResponse)
def create_job(job: schemas.JobCreate, db=Depends(get_db)):
    doc_ref = db.collection('jobs').document()
    job_dict = job.model_dump()
    job_dict['id'] = doc_ref.id
    doc_ref.set(job_dict)
    return job_dict

@app.get("/jobs/", response_model=List[schemas.JobResponse])
def get_jobs(skip: int = 0, limit: int = 100, db=Depends(get_db)):
    jobs = []
    docs = db.collection('jobs').limit(limit).stream()
    for doc in docs:
        jobs.append(doc.to_dict())
    return jobs

@app.get("/jobs/{job_id}", response_model=schemas.JobResponse)
def get_job(job_id: str, db=Depends(get_db)):
    doc = db.collection('jobs').document(job_id).get()
    if not doc.exists:
         raise HTTPException(status_code=404, detail="Job not found")
    return doc.to_dict()

# Candidates endpoints
@app.post("/jobs/{job_id}/apply", response_model=schemas.CandidateResponse)
async def submit_application(
    job_id: str, 
    file: UploadFile = File(...),
    db=Depends(get_db)
):
    job_doc = db.collection('jobs').document(job_id).get()
    if not job_doc.exists:
        raise HTTPException(status_code=404, detail="Job not found")
    job_data = job_doc.to_dict()
        
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
    contents = await file.read()
    
    # Extract text
    resume_text = resume_parser.extract_text_from_pdf(contents)
    
    if not resume_text:
        raise HTTPException(status_code=400, detail="Could not extract text from the provided PDF")
        
    # Run screening and extraction
    ai_result = resume_parser.mock_ai_screening(
        resume_text=resume_text,
        job_description=job_data.get('description', ''),
        job_requirements=job_data.get('requirements', '')
    )
    
    doc_ref = db.collection('candidates').document()
    candidate_dict = {
        "id": doc_ref.id,
        "name": ai_result['name'],
        "email": ai_result['email'],
        "phone": ai_result['phone'],
        "resume_text": resume_text,
        "match_score": ai_result['score'],
        "screening_summary": ai_result['summary'],
        "job_id": job_id
    }
    
    doc_ref.set(candidate_dict)
    return candidate_dict

@app.get("/jobs/{job_id}/candidates", response_model=List[schemas.CandidateResponse])
def get_job_candidates(job_id: str, db=Depends(get_db)):
    candidates = []
    # Queries without compound indexes: match job_id, stream, then sort in python
    docs = db.collection('candidates').where('job_id', '==', job_id).stream()
    for doc in docs:
        candidates.append(doc.to_dict())
        
    # Sort in memory to avoid generating the required Firebase composite index link
    candidates.sort(key=lambda x: x.get('match_score', 0), reverse=True)
    return candidates

@app.delete("/candidates/{candidate_id}", status_code=204)
def delete_candidate(candidate_id: str, db=Depends(get_db)):
    doc_ref = db.collection('candidates').document(candidate_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    doc_ref.delete()
    return {"ok": True}
