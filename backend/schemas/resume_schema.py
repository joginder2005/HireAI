from pydantic import BaseModel,Field

class ResumeAnalysis(BaseModel):
    name:str|None=None
    email:str|None=None
    phone:str|None=None

    skills:list[str]=Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    experience_years: float | None = None
    projects: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
