
from fastapi import APIRouter, HTTPException, Depends, Query
from dependencies.roles import roles_required
from schemas.job import JobCreate, JobUpdate
from database import jobs_collection, profile_collection
from datetime import datetime, timezone
from dependencies.auth import get_current_user
from bson import ObjectId
from services.job_matcher import match_candidate_with_job
from services.match_explainer import explain_job_match
router = APIRouter()


#  CREATE JOB
@router.post("/create")
def create_jobs(
    data: JobCreate,
    current_user: dict = Depends(
        roles_required(["recruiter", "admin"])
    )
):
    job_data = data.model_dump()
    job_data["recruiter_id"] = current_user["_id"]
    job_data["created_at"] = datetime.now(timezone.utc)

    result = jobs_collection.insert_one(job_data)

    return {
        "message": "Job creation allowed",
        "job_id": str(result.inserted_id),
        "recruiter_id": str(current_user["_id"])
    }


# 2. GET ALL JOBS
@router.get("/all")
def get_all_jobs(
    search: str | None = None,
    location: str | None = None,
    employment_type: str | None = None,
    min_experience: int | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
):
    skip = (page - 1) * limit
    query = {}

    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"company": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}}
        ]

    if location:
        query["location"] = {
            "$regex": location,
            "$options": "i"
        }

    if employment_type:
        query["employment_time"] = employment_type

    if min_experience is not None:
        query["min_experience"] = {"$lte": min_experience}

    total_jobs = jobs_collection.count_documents(query)

    total_pages = (total_jobs + limit - 1) // limit

    jobs = list(
        jobs_collection.find(query).skip(skip).limit(limit)
    )

    for job in jobs:
        job["_id"] = str(job["_id"])

        if job.get("recruiter_id"):
            job["recruiter_id"] = str(job["recruiter_id"])

    return {
        "message": "Jobs fetched successfully",
        "page": page,
        "limit": limit,
        "total_jobs": total_jobs,
        "total_pages": total_pages,
        "jobs": jobs
    }



@router.get("/recommended")
def recommended_jobs(
    min_score: float = Query(50, ge=0, le=100),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user)

):

    # Check candidate role
    if current_user.get("role") != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can view recommended jobs"
        )

    # Fetch candidate profile
    profile = profile_collection.find_one({
        "_id": current_user["_id"]
    })

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found"
        )

    # Get resume analysis
    candidate = profile.get("resume_analysis")

    if not candidate:
        raise HTTPException(
            status_code=400,
            detail="Please analyze your resume first"
        )

    # Fetch active jobs
    jobs = jobs_collection.find(
        {"status": "active"},
        {
            "title": 1,
            "skills": 1,
            "min_experience": 1,
            "education_required": 1
        }
    )
    results = []

    for job in jobs:

        result = match_candidate_with_job(
            candidate,
            job
        )

        result["job_id"] = str(job["_id"])

        results.append(result)

    # Sort highest matching score first
    results.sort(
        key=lambda x: x["final_score"],
        reverse=True
    )

    # Filter jobs using requested minimum score
    filtered_results = [
        job for job in results
        if job["final_score"] >= min_score
    ]

    # Pagination after filtering
    total_jobs = len(filtered_results)

    start = (page - 1) * limit
    end = start + limit

    paginated_results = filtered_results[start:end]

    return {
    "total_jobs": len(results),
    "page": page,
    "limit": limit,
    "total_pages": (total_jobs + limit - 1) // limit,
    "recommended_jobs": paginated_results
}

# 4. EXPLAIN AI JOB MATCH
@router.get("/explain/{job_id}")
def explain_match(
    job_id: str,
    current_user: dict = Depends(get_current_user)
):

    if current_user.get("role") != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can request match explanations"
        )

    if not ObjectId.is_valid(job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    profile = profile_collection.find_one({
        "_id": current_user["_id"]
    })

    if not profile or not profile.get("resume_analysis"):
        raise HTTPException(
            status_code=400,
            detail="Please analyze your resume first"
        )

    candidate = profile["resume_analysis"]

    job = jobs_collection.find_one({
        "_id": ObjectId(job_id),
        "status": "active"
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Active job not found"
        )

    match_result = match_candidate_with_job(
        candidate,
        job
    )

    try:
        explanation = explain_job_match(
            candidate,
            match_result
    )

    except RuntimeError as e:
        raise HTTPException(
            status_code=503,
            detail=str(e)
    )

    return {
        "message": "Match explanation generated",
        "match_result": match_result,
        "ai_explanation": explanation
    }


# 4. GET JOB BY ID
@router.get("/{job_id}")
def get_job_by_id(job_id: str):

    if not ObjectId.is_valid(job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    job = jobs_collection.find_one({
        "_id": ObjectId(job_id)
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job does not exist"
        )

    job["_id"] = str(job["_id"])

    if job.get("recruiter_id"):
        job["recruiter_id"] = str(job["recruiter_id"])

    return {
        "message": "Job fetched successfully",
        "job": job
    }


# 5. UPDATE JOB (POST - kept for backward compatibility)
@router.post("/{job_id}")
def update_job_post(
    job_id: str,
    data: JobUpdate,
    current_user: dict = Depends(
        roles_required(["recruiter", "admin"])
    )
):

    if not ObjectId.is_valid(job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    job = jobs_collection.find_one({
        "_id": ObjectId(job_id)
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job does not exist"
        )

    if (
        current_user["role"] != "admin"
        and job["recruiter_id"] != current_user["_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot update someone else's job"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    jobs_collection.update_one(
        {"_id": ObjectId(job_id)},
        {"$set": update_data}
    )

    return {
        "message": "Job updated successfully"
    }


# 6. UPDATE JOB (PATCH)
@router.patch("/{job_id}")
def update_job_patch(
    job_id: str,
    data: JobUpdate,
    current_user: dict = Depends(
        roles_required(["recruiter", "admin"])
    )
):

    if not ObjectId.is_valid(job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    job = jobs_collection.find_one({
        "_id": ObjectId(job_id)
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job does not exist"
        )

    if (
        current_user["role"] != "admin"
        and job["recruiter_id"] != current_user["_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot update someone else's job"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    jobs_collection.update_one(
        {"_id": ObjectId(job_id)},
        {"$set": update_data}
    )

    return {
        "message": "Job updated successfully"
    }


# 7. DELETE JOB
@router.delete("/{job_id}")
def delete_job(
    job_id: str,
    current_user: dict = Depends(
        roles_required(["recruiter", "admin"])
    )
):

    if not ObjectId.is_valid(job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    job = jobs_collection.find_one({
        "_id": ObjectId(job_id)
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job does not exist"
        )

    if (
        current_user["role"] != "admin"
        and job["recruiter_id"] != current_user["_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot delete someone else's job"
        )

    jobs_collection.delete_one({
        "_id": ObjectId(job_id)
    })

    return {
        "message": "Job deleted successfully",
        "deleted_job_id": str(job["_id"])
    }
