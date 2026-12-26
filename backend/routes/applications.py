from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, Field, ValidationError
from pymongo.errors import DuplicateKeyError

from database import (
    applications_collection,
    jobs_collection,
    profile_collection,
    users_collection,
)
from dependencies.auth import get_current_user
from schemas.application import ApplicationCreate, ApplicationStatusUpdate
from services.email_service import (
    send_application_confirmation,
    send_interview_invitation,
    send_rejection_email,
    send_selection_email
)

router = APIRouter()


class ApplicationBody(BaseModel):
    cover_letter: str = Field(..., min_length=20)


def _serialize_object_ids(doc: dict) -> dict:
    return {
        key: str(value) if isinstance(value, ObjectId) else value
        for key, value in doc.items()
    }


@router.post("/apply", status_code=201)
def apply_job(
    data: ApplicationCreate,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
):
    # 1. Check candidate role
    if current_user["role"] != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can apply for jobs",
        )

    # 2. Validate job_id
    if not ObjectId.is_valid(data.job_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Job ID",
        )

    job_id = ObjectId(data.job_id)

    # 3. Check whether job exists
    job = jobs_collection.find_one({"_id": job_id})
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    # 4. Check duplicate application
    existing_application = applications_collection.find_one(
        {
            "job_id": job_id,
            "candidate_id": current_user["_id"],
        }
    )
    if existing_application:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job",
        )

    # 5. Create application document
    application_data = {
        "job_id": job_id,
        "candidate_id": current_user["_id"],
        "cover_letter": data.cover_letter,
        "status": "pending",
        "applied_at": datetime.now(timezone.utc),
    }

    # 6. Insert into MongoDB
    try:
        result = applications_collection.insert_one(application_data)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job",
        )

    background_tasks.add_task(
        send_application_confirmation,
        candidate_email=current_user["email"],
        candidate_name=current_user.get("name", "Candidate"),
        job_title=job.get("title", "the role"),
    )

    return {
        "message": "Job application submitted successfully",
        "application_id": str(result.inserted_id),
        "job_id": str(job_id),
    }


@router.post("/apply/{job_id}", status_code=201)
def apply_job_by_path(
    job_id: str,
    body: ApplicationBody,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
):
    try:
        data = ApplicationCreate(job_id=job_id, cover_letter=body.cover_letter)
    except ValidationError as exc:
        raise HTTPException(
            status_code=422,
            detail=[
                {"loc": list(err["loc"]), "msg": err["msg"], "type": err["type"]}
                for err in exc.errors()
            ],
        )

    return apply_job(
        data=data,
        background_tasks=background_tasks,
        current_user=current_user,
    )


@router.get("")
def list_applications(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "candidate":
        return get_my_applications(current_user=current_user)
    if current_user["role"] in ["recruiter", "admin"]:
        return get_recruiter_applications(current_user=current_user)
    raise HTTPException(
        status_code=403,
        detail="You do not have permission to view applications",
    )


@router.get("/my-applications")
def get_my_applications(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can view their applications",
        )

    applications = list(
        applications_collection.find({"candidate_id": current_user["_id"]}).sort(
            "applied_at", -1
        )
    )

    for application in applications:
        job_id = application["job_id"]
        job = jobs_collection.find_one({"_id": job_id})

        application["_id"] = str(application["_id"])
        application["job_id"] = str(job_id)
        application["candidate_id"] = str(application["candidate_id"])

        if job:
            application["job"] = _serialize_object_ids(job)

    return {
        "message": "Applications fetched successfully",
        "total_applications": len(applications),
        "applications": applications,
    }


@router.get("/recruiter-applications")
def get_recruiter_applications(current_user: dict = Depends(get_current_user)):
    # 1. Check recruiter/admin role
    if current_user["role"] not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters and admins can access applications",
        )

    # 2. Find jobs based on role
    if current_user["role"] == "admin":
        jobs = list(jobs_collection.find())
    else:
        jobs = list(jobs_collection.find({"recruiter_id": current_user["_id"]}))

    if not jobs:
        return {
            "message": "No jobs found",
            "total_applications": 0,
            "applications": [],
        }

    jobs_by_id = {str(job["_id"]): job for job in jobs}
    job_ids = [job["_id"] for job in jobs]

    # 3. Fetch applications
    applications = list(
        applications_collection.find({"job_id": {"$in": job_ids}}).sort(
            "applied_at", -1
        )
    )
    if not applications:
        return {
            "message": "Applications fetched successfully",
            "total_applications": 0,
            "applications": [],
        }

    # 4. Batch-fetch candidate profiles and user emails/usernames
    cand_ids = list({app["candidate_id"] for app in applications if app.get("candidate_id")})

    profiles_by_id = {}
    for profile in profile_collection.find(
        {"$or": [{"_id": {"$in": cand_ids}}, {"user_id": {"$in": cand_ids}}]},
        {"resume_embeddings": 0, "chunks": 0},
    ):
        profiles_by_id[str(profile["_id"])] = profile
        if profile.get("user_id"):
            profiles_by_id[str(profile["user_id"])] = profile

    user_ids = list(
        {p["user_id"] for p in profiles_by_id.values() if p.get("user_id")} | set(cand_ids)
    )
    users_by_id = {
        str(u["_id"]): u
        for u in users_collection.find(
            {"_id": {"$in": user_ids}},
            {"username": 1, "name": 1, "email": 1},
        )
    }

    # 5. Enrich applications with readable fields
    for application in applications:
        candidate_id = application["candidate_id"]
        job_id = application["job_id"]

        candidate = profiles_by_id.get(str(candidate_id))
        user = (
            users_by_id.get(str(candidate["user_id"]))
            if candidate and candidate.get("user_id")
            else None
        ) or users_by_id.get(str(candidate_id))
        job = jobs_by_id.get(str(job_id))

        application["_id"] = str(application["_id"])
        application["candidate_id"] = str(candidate_id)
        application["job_id"] = str(job_id)

        application["candidate_name"] = (
            (candidate.get("full_name") if candidate else None)
            or (candidate.get("name") if candidate else None)
            or (user.get("name") if user else None)
            or (user.get("username") if user else None)
            or "Candidate"
        )
        application["candidate_email"] = user.get("email", "") if user else ""
        application["candidate_skills"] = candidate.get("skills", []) if candidate else []
        application["has_resume"] = bool(
            candidate
            and (
                candidate.get("resume_analysis")
                or candidate.get("resume_url")
                or candidate.get("resume_text")
            )
        )
        application["job_title"] = job.get("title", "Untitled Role") if job else "Untitled Role"
        application["job_location"] = job.get("location", "") if job else ""

        if candidate:
            application["candidate"] = _serialize_object_ids(dict(candidate))
        if job:
            application["job"] = _serialize_object_ids(dict(job))

    return {
        "message": "Applications fetched successfully",
        "total_applications": len(applications),
        "applications": applications,
    }


@router.patch("/{application_id}/status")
def update_application_status(
    application_id: str,
    data: ApplicationStatusUpdate,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
):
    # Check recruiter/admin role
    if current_user["role"] not in ["recruiter", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only recruiters and admins can update application status",
        )

    # Validate application ID
    if not ObjectId.is_valid(application_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid Application ID",
        )

    # Find application
    application = applications_collection.find_one({"_id": ObjectId(application_id)})
    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found",
        )

    # Find associated job
    job = jobs_collection.find_one({"_id": application["job_id"]})
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Associated job not found",
        )

    # Check recruiter ownership
    if (
        current_user["role"] != "admin"
        and job.get("recruiter_id") != current_user["_id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot update this application",
        )

    # Update application status
    applications_collection.update_one(
        {"_id": ObjectId(application_id)},
        {"$set": {"status": data.status}},
    )

    status = data.status.lower()
    if status in ["shortlisted", "interview", "selected", "rejected"]:
        candidate = users_collection.find_one({"_id": application["candidate_id"]})

        if candidate and candidate.get("email"):
            candidate_email = candidate["email"]
            candidate_name = candidate.get("name") or candidate.get("username") or "Candidate"
            job_title = job.get("title", "the role") if job else "the role"

            if status in ["shortlisted", "interview"]:
                background_tasks.add_task(
                    send_interview_invitation,
                    candidate_email=candidate_email,
                    candidate_name=candidate_name,
                    job_title=job_title,
                    interview_details="Our hiring team will share the meeting link and schedule shortly.",
                )
            elif status == "selected":
                background_tasks.add_task(
                    send_selection_email,
                    candidate_email=candidate_email,
                    candidate_name=candidate_name,
                    job_title=job_title,
                )
            elif status == "rejected":
                background_tasks.add_task(
                    send_rejection_email,
                    candidate_email=candidate_email,
                    candidate_name=candidate_name,
                    job_title=job_title,
                )

    return {
        "message": "Application status updated successfully",
        "application_id": application_id,
        "new_status": data.status,
    }