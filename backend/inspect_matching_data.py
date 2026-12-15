from database import profile_collection, jobs_collection
from pprint import pprint

# Get candidate profile
profile = profile_collection.find_one(
    {"resume_analysis": {"$exists": True}},
    {"resume_analysis": 1}
)

# Get one job
job = jobs_collection.find_one()

print("\n========== CANDIDATE ANALYSIS ==========")

if profile:
    pprint(profile.get("resume_analysis"))
else:
    print("No analyzed candidate found")

print("\n========== JOB DOCUMENT ==========")

if job:
    job.pop("_id", None)
    pprint(job)
else:
    print("No jobs found")
