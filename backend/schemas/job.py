from pydantic import BaseModel,Field,EmailStr
from typing import Literal

class JobCreate(BaseModel):
    title:str=Field(minlength=3,maxlength=100)
    description:str=Field(min_length=10)
    skills:list[str]=Field(min_length=1)
    location:str
    employment_time:Literal["full-time","part-time","internship","contract"]
    education_required: str | None = None
    min_experience:int=Field(ge=0)
    max_experience:int=Field(ge=0)
    salary_min:int=Field(ge=0)
    salary_max:int=Field(ge=0)

class JobUpdate(BaseModel):
    title:str|None=Field(default=None, min_length=3, max_length=100)
    description:str|None= Field(default=None, min_length=20)
    skills:list[str]|None=None
    location:str|None=None
    education_required: str | None = None
    min_experience:int|None=Field(default=None, ge=0)
    max_experience:int|None=Field(default=None, ge=0)
    employment_time:Literal["full-time","part-time","internship","contract"]|None=None
    salary_min:int|None=Field(default=None, ge=0)
    salary_max:int|None=Field(default=None, ge=0)
