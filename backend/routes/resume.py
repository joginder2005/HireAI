from fastapi import APIRouter,HTTPException,Depends
from datetime import datetime,timezone,timedelta

from dependencies.auth import get_current_user
from database import profile_collection
from services.resume_analyzer import analyze_resume

router=APIRouter()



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
