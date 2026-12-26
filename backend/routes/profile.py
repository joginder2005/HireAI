from fastapi import APIRouter,HTTPException,Depends,UploadFile,File
from schemas.profile import CandidateProfile,CandidateProfileUpdate
from dependencies.auth import get_current_user
from database import profile_collection
from bson import ObjectId
from pymupdf import FileDataError
from requests.exceptions import RequestException
from services.resume_parser import extract_resume_text
from services.rag_service import store_resume_chunks
import cloudinary.uploader
import os
import uuid
import shutil

router=APIRouter()

@router.post("/create")
def create_profile(data:CandidateProfile,current_user:dict=Depends(get_current_user)):
   if current_user["role"]!="candidate":
       raise HTTPException(status_code=403,detail="Only candidates can create a profile")


   existing_profile=profile_collection.find_one({"_id":current_user["_id"]})
   if existing_profile:
       raise HTTPException(status_code=409,detail="Profile already exists")

   profile_data=data.model_dump()
   profile_data["_id"]=current_user["_id"]

   result=profile_collection.insert_one(profile_data)
   return{
       "message":"Profile created successfully",
       "profile_id":str(result.inserted_id)
   }



@router.get("/me")
def get_my_profile(current_user:dict=Depends(get_current_user)):

    if current_user["role"]!="candidate":
        raise HTTPException(status_code=403,detail="Only candidates can access their profile")

    user_id=current_user["_id"]
    profile=profile_collection.find_one({"_id":user_id})

    if not profile:
        raise HTTPException(status_code=404,detail="Profile not found")

    profile["_id"]=str(profile["_id"])
    return{
        "message":"Profile fetched successfully",
        "profile":profile
    }


@router.patch("/me")
def update_my_profile(
    data: CandidateProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can update their profile"
        )

    user_id = current_user["_id"]

    profile = profile_collection.find_one({"_id": user_id})

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    profile_collection.update_one(
        {"_id": user_id},
        {"$set": update_data}
    )

    return {
        "message": "Profile updated successfully"
    }

@router.post("/upload-resume")
def upload_resume(file:UploadFile=File(...),current_user:dict=Depends(get_current_user)):
    if current_user["role"]!="candidate":
        raise HTTPException(status_code=403,detail="Only candidates can upload resumes")


    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400,detail="Only PDF files are allowed")

    #read pdf file first 5 byte check it pdf
    if file.file.read(5)!=b"%PDF-":
        raise HTTPException(status_code=400,detail="Invalid PDF file")
    #reset byte to 0
    file.file.seek(0)


    profile = profile_collection.find_one({
        "_id": current_user["_id"]
    })

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found"
        )

    unique_filename=f"{uuid.uuid4()}.pdf"

    upload_dir="uploads/resumes"
    os.makedirs(upload_dir,exist_ok=True)

    result = cloudinary.uploader.upload(
    file.file,
    resource_type="raw",
    folder="hireai/resumes"
    )

    resume_url = result["secure_url"]

# Save URL in MongoDB
    profile_collection.update_one(
        {"_id": current_user["_id"]},
        {
        "$set": {
            "resume_url": resume_url
        }
        }
    )

    return {
    "message": "Resume uploaded successfully",
    "resume_url": resume_url
    }


@router.post("/parse-resume")
def parse_resume(
    current_user: dict = Depends(get_current_user)
):

    # 1. Check candidate role
    if current_user.get("role") != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can parse resumes"
        )

    # 2. Find candidate profile
    profile = profile_collection.find_one({
        "_id": current_user["_id"]
    })

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Candidate profile not found"
        )

    # 3. Get resume URL
    resume_url = profile.get("resume_url")

    if not resume_url:
        raise HTTPException(
            status_code=400,
            detail="Please upload your resume first"
        )

    # 4. Extract text from PDF
    try:
        resume_text = extract_resume_text(resume_url)

    except RequestException:
        raise HTTPException(
            status_code=502,
            detail="Unable to download resume"
        )

    except (FileDataError, ValueError):
        raise HTTPException(
            status_code=422,
            detail="Invalid or corrupted PDF"
        )

    # 5. Check extracted text
    if not resume_text:
        raise HTTPException(
            status_code=422,
            detail="No text found. This PDF may be scanned and require OCR."
        )

    # 6. Save extracted text in candidate profile
    profile_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "resume_text": resume_text
            }
        }
    )

    # 7. Generate chunks & embeddings and save in resume_chunks collection
    try:
        chunks_count = store_resume_chunks(str(current_user["_id"]), resume_text)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Resume parsed, but failed to generate embeddings: {str(e)}"
        )

    return {
        "message": "Resume parsed and indexed successfully",
        "characters_extracted": len(resume_text),
        "chunks_stored": chunks_count,
        "resume_text": resume_text
    }