import io
import re
import os
import json
from PyPDF2 import PdfReader
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key and api_key != "your_api_key_here":
    genai.configure(api_key=api_key)

def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text.strip()

def mock_ai_screening(resume_text: str, job_description: str, job_requirements: str):
    """
    Uses Gemini API to screen the resume against the job description.
    Returns a score (0-100) and a summary.
    """
    if not api_key or api_key == "your_api_key_here":
        raise ValueError("GEMINI_API_KEY is not set in the .env file. Please add your key and restart the server.")

    # Using gemini-1.5-flash for fast and cost-effective text reasoning
    model = genai.GenerativeModel('gemini-2.5-flash')
    
    prompt = f"""
    You are an expert technical recruiter and ATS system.
    Please evaluate the following candidate's resume against the job description and requirements.
    Also, extract their basic contact information securely.
    
    Job Description:
    {job_description}
    
    Job Requirements:
    {job_requirements}
    
    Candidate Resume Text:
    {resume_text}
    
    Provide your evaluation strictly as a pristine JSON object with exactly the following 5 keys:
    "name": The full name of the candidate. If not found, use "Unknown Candidate".
    "email": The candidate's email address. If not found, use "Not provided".
    "phone": The candidate's phone number. If not found, use "Not provided".
    "score": A float between 0 and 100 representing how well the candidate fits the role. Be realistic and critical.
    "summary": A brief 2-3 sentence paragraph summarizing your reasoning for the score, highlighting key strengths or missing requirements.
    
    Do not output any markdown formatting (like ```json), just the raw JSON object.
    """
    
    response = model.generate_content(prompt)
    response_text = response.text.strip()
    
    # Clean up possible markdown if the model disobeys
    if response_text.startswith("```json"):
        response_text = response_text.replace("```json", "", 1)
    if response_text.endswith("```"):
        response_text = response_text[:-3]
    response_text = response_text.strip()
    
    try:
        result = json.loads(response_text)
        return {
            "score": float(result.get("score", 50.0)),
            "summary": result.get("summary", "Score generated successfully."),
            "name": result.get("name", "Unknown Candidate"),
            "email": result.get("email", "Not provided"),
            "phone": result.get("phone", "Not provided")
        }
    except Exception as e:
        print(f"Error parsing Gemini response: {response_text}")
        fallback = basic_info_extractor(resume_text)
        return {
            "score": 50.0,
            "summary": "AI Screening completed but the response format was invalid.",
            "name": fallback.get("name", "Unknown Candidate"),
            "email": fallback.get("email", "Not provided"),
            "phone": fallback.get("phone", "Not provided")
        }
    
def basic_info_extractor(text: str):
    email = "applicant@example.com"
    email_match = re.search(r'[\w\.-]+@[\w\.-]+', text)
    if email_match:
        email = email_match.group(0)
        
    phone = "Not provided"
    phone_match = re.search(r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    if phone_match:
        phone = phone_match.group(0)
        
    # Naive name extraction (first line or two)
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = lines[0] if lines else "Unknown Candidate"
    # clean up name if it's too long
    if len(name) > 30:
        name = "Unknown Candidate"
        
    return {"name": name, "email": email, "phone": phone}
