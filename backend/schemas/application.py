from pydantic import BaseModel, Field
from typing import Literal

class ApplicationCreate(BaseModel):
    job_id: str
    cover_letter: str = Field(min_length=20)



class ApplicationStatusUpdate(BaseModel):
    status: Literal[
        "pending",
        "shortlisted",
        "rejected",
        "selected"
    ]
