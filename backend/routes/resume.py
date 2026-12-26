from fastapi import APIRouter,HTTPException,Depends
from datetime import datetime,timezone,timedelta
from bson import ObjectId
from pydantic import BaseModel,Field

from dependencies.auth import get_current_user
from database import profile_collection
from services.resume_analyzer import analyze_resume
from services.rag_service import ask_resume_question

router=APIRouter()

class ResumeQuestionRequest(BaseModel):
    candidate_id: str = Field(..., description="MongoDB ObjectId of the candidate")
    question: str = Field(..., min_length=3, description="Question about the candidate's resume")

@router.post("/analyze-resume")
def analyze_candidate_resume(
    current_user: dict = Depends(get_current_user)
):

    #  Check candidate role
    if current_user.get("role") != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can analyze resumes"
        )

    #  Find candidate profile
    profile = profile_collection.find_one({
        "_id": current_user["_id"]
    })

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found"
        )

    # Get extracted resume text
    resume_text = profile.get("resume_text")

    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Please parse your resume first"
        )

    # Analyze using Gemini
    try:
        analysis = analyze_resume(resume_text)

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Resume analysis failed. Please try again."
        )

    # Convert Pydantic model to dictionary
    analysis_data = analysis.model_dump()

    #  Save analysis in MongoDB
    profile_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "resume_analysis": analysis_data,
                "analyzed_at": datetime.now(timezone.utc)
            }
        }
    )

    return {
        "message": "Resume analyzed successfully",
        "analysis": analysis_data
    }

@router.post("/ask-resume")
def ask_about_candidate_resume(
    payload: ResumeQuestionRequest,
    current_user: dict = Depends(get_current_user)
):
    # 1. Sirf recruiter ya admin ko allow karo
    if current_user.get("role") not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters or admins can query candidate resumes"
        )

    # 2. Validate candidate_id format
    if not ObjectId.is_valid(payload.candidate_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid candidate_id format"
        )

    # 3. Check karo ki candidate profile exist karta hai ya nahi
    profile = profile_collection.find_one({"_id": ObjectId(payload.candidate_id)})
    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found"
        )

    # 4. RAG pipeline se answer generate karo
    try:
        result = ask_resume_question(payload.candidate_id, payload.question)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to generate answer from resume: {str(e)}"
        )

    return {
        "candidate_id": payload.candidate_id,
        "question": payload.question,
        "answer": result["answer"],
        "sources": result["sources"]
    }