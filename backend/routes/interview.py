from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from bson import ObjectId
from datetime import datetime, timezone

from dependencies.auth import get_current_user
from database import profile_collection, jobs_collection
from services.interview_service import generate_interview_questions

router = APIRouter()


class InterviewRequest(BaseModel):
    candidate_id: str = Field(..., description="MongoDB ObjectId of the candidate")
    job_id: str = Field(..., description="MongoDB ObjectId of the job")


@router.post("/generate-interview-questions")
def create_interview_questions(
    payload: InterviewRequest,
    current_user: dict = Depends(get_current_user)
):
    # 1. Sirf recruiter ya admin ko allow karo
    if current_user.get("role") not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters or admins can generate interview questions"
        )

    # 2. ObjectId formats validate karo
    if not ObjectId.is_valid(payload.candidate_id) or not ObjectId.is_valid(payload.job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid candidate_id or job_id format"
        )

    # 3. Candidate profile aur resume_text fetch karo
    profile = profile_collection.find_one({"_id": ObjectId(payload.candidate_id)})
    if not profile:
        raise HTTPException(status_code=404, detail="Candidate profile not found")

    resume_text = profile.get("resume_text")
    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Candidate resume has not been parsed yet"
        )

    # 4. Job details fetch karo
    job = jobs_collection.find_one({"_id": ObjectId(payload.job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    job_title = job.get("title", "Software Engineer")
    job_description = job.get("description", "")

    # 5. Gemini se structured interview questions generate karo
    try:
        questions = generate_interview_questions(
            job_title=job_title,
            job_description=job_description,
            resume_text=resume_text
        )
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to generate interview questions: {str(e)}"
        )

    return {
        "candidate_id": payload.candidate_id,
        "job_id": payload.job_id,
        "job_title": job_title,
        "generated_at": datetime.now(timezone.utc),
        "interview_questions": questions.model_dump()
    }