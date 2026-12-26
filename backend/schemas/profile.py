from pydantic import BaseModel,Field

class CandidateProfile(BaseModel):
    full_name:str=Field(min_length=2)
    phone:str
    skills:list[str]=Field(min_length=1)
    education:str
    experience:int=Field(ge=0)
    resume_url:str|None=None


class CandidateProfileUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    skills: list[str] | None = None
    education: str | None = None
    experience: int | None = Field(default=None, ge=0)  
    resume_url: str | None = None