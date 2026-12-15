
from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime, timezone
from pymongo.errors import DuplicateKeyError
from dependencies.auth import get_current_user
from schemas.application import ApplicationCreate,ApplicationStatusUpdate
from database import jobs_collection, applications_collection,profile_collection

router = APIRouter()

@router.post("/apply", status_code=201)
def apply_job(
    data: ApplicationCreate,
    current_user: dict = Depends(get_current_user)
):
    # 1. Check candidate role
    if current_user["role"] != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can apply for jobs"
        )

    # 2. Validate job_id
    if not ObjectId.is_valid(data.job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID"
        )

    job_id = ObjectId(data.job_id)

    # 3. Check whether job exists
    job = jobs_collection.find_one({"_id": job_id})

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    # 4. Check duplicate application
    existing_application = applications_collection.find_one({
        "job_id": job_id,
        "candidate_id": current_user["_id"]
    })

    if existing_application:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job"
        )

    # 5. Create application document
    application_data = {
        "job_id": job_id,
        "candidate_id": current_user["_id"],
        "cover_letter": data.cover_letter,
        "status": "pending",
        "applied_at": datetime.now(timezone.utc)
    }

    # 6. Insert into MongoDB

    try:
        result = applications_collection.insert_one(application_data)
    except DuplicateKeyError:
        raise HTTPException(
        status_code=409,
        detail="You have already applied for this job"
    )
    # 7. Return application ID
    return {
        "message": "Job application submitted successfully",
        "application_id": str(result.inserted_id),
        "job_id": str(job_id)
    }



@router.get("/my-applications")
def get_my_applications(
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can view their applications"
        )

    applications = list(
        applications_collection.find({
            "candidate_id": current_user["_id"]
        }).sort("applied_at", -1)
    )

    for application in applications:
        job_id = application["job_id"]

        job = jobs_collection.find_one({"_id": job_id})

        application["_id"] = str(application["_id"])
        application["job_id"] = str(job_id)
        application["candidate_id"] = str(application["candidate_id"])

        if job:
            job["_id"] = str(job["_id"])
            if job.get("recruiter_id"):
                job["recruiter_id"] = str(job["recruiter_id"])
            application["job"] = job

    return {
        "message": "Applications fetched successfully",
        "total_applications": len(applications),
        "applications": applications
    }


@router.get("/recruiter-applications")
def get_recruiter_applications(
    current_user: dict = Depends(get_current_user)
):
    # 1. Check recruiter/admin role
    if current_user["role"] not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters and admins can access applications"
        )

    # 2. Find jobs based on role
    if current_user["role"] == "admin":
        jobs = list(jobs_collection.find())
    else:
        jobs = list(jobs_collection.find({
            "recruiter_id": current_user["_id"]
        }))

    # 3. Extract job IDs
    job_ids = [job["_id"] for job in jobs]


    if not job_ids:
        return {
            "message": "No jobs found",
            "total_applications": 0,
            "applications": []
        }


    applications = list(
        applications_collection.find({
            "job_id": {"$in": job_ids}
        }).sort("applied_at", -1)
    )

    # 5. Fetch candidate and job details
    for application in applications:

        candidate_id = application["candidate_id"]
        job_id = application["job_id"]

        # Find candidate profile
        candidate = profile_collection.find_one({
            "_id": candidate_id
        })

        # Find job
        job = jobs_collection.find_one({
            "_id": job_id
        })

        # Convert application ObjectIds
        application["_id"] = str(application["_id"])
        application["candidate_id"] = str(candidate_id)
        application["job_id"] = str(job_id)

        # Convert candidate details
        if candidate:
            candidate["_id"] = str(candidate["_id"])
            application["candidate"] = candidate

        # Convert job details
        if job:
            job["_id"] = str(job["_id"])

            if job.get("recruiter_id"):
                job["recruiter_id"] = str(job["recruiter_id"])

            application["job"] = job

    # 6. Return dashboard data
    return {
        "message": "Applications fetched successfully",
        "total_applications": len(applications),
        "applications": applications
    }



@router.patch("/{application_id}/status")
def update_application_status(
    application_id: str,
    data: ApplicationStatusUpdate,
    current_user: dict = Depends(get_current_user)
):

    # 1. Check recruiter/admin role
    if current_user["role"] not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters and admins can update application status"
        )

    # 2. Validate application ID
    if not ObjectId.is_valid(application_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Application ID"
        )

    # 3. Find application
    application = applications_collection.find_one({
        "_id": ObjectId(application_id)
    })

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    # 4. Find associated job
    job = jobs_collection.find_one({
        "_id": application["job_id"]
    })

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Associated job not found"
        )

    # 5. Check recruiter ownership
    if (
        current_user["role"] != "admin"
        and job["recruiter_id"] != current_user["_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot update this application"
        )

    # 6. Update application status
    applications_collection.update_one(
        {"_id": ObjectId(application_id)},
        {
            "$set": {
                "status": data.status
            }
        }
    )

    return {
        "message": "Application status updated successfully",
        "application_id": application_id,
        "new_status": data.status
    }
