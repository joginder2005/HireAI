import os
from dotenv import load_dotenv
from pymongo import MongoClient
load_dotenv()
MONGO_URL=os.getenv("MONGO_URL")

client=MongoClient(MONGO_URL)
db=client["hire"]
users_collection=db["users"]
jobs_collection=db["jobs"]
applications_collection=db["applications"]
profile_collection=db["candidate_profile"]
applications_collection = db["applications"]
resume_chunks_collection = db["resume_chunks"]
users_collection.create_index("email",unique=True)
applications_collection.create_index(
    [("candidate_id", 1), ("job_id", 1)],
    unique=True
)

jobs_collection.create_index([
    ("status", 1),
    ("created_at", -1)
])