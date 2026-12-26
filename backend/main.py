from fastapi import FastAPI,HTTPException
from database import client
from routes import auth,applications
from routes import user
from routes import jobs
from routes import profile,resume
from fastapi.middleware.cors import CORSMiddleware
from routes import interview

from pathlib import Path
from fastapi import Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app=FastAPI(title="HireAI API")

BASE_DIR = Path(__file__).resolve().parent
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

ROUTES_CONFIG = {
    "register": "/auth/register",
    "login": "/auth/login",
    "userProfile": "/users/profile",
    "jobsAll": "/job/all",
    "jobsCreate": "/job/create",
    "jobsRecommended": "/job/recommended",
    "jobsExplainPrefix": "/job/explain/",
    "jobsByIdPrefix": "/job/",
    "profileCreate": "/profile/create",
    "profileMe": "/profile/me",
    "uploadResume": "/profile/upload-resume",
    "parseResume": "/profile/parse-resume",
    "analyzeResume": "/analyze/analyze-resume",
    "askResume": "/analyze/ask-resume",
    "generateInterview": "/interview/generate-interview-questions",
    
    "appsList": "/applications",
    "appsApplyPrefix": "/applications/apply/",
    "appsBasePrefix": "/applications/",
}

@app.get("/", response_class=HTMLResponse, include_in_schema=False)
def serve_frontend(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "app_name": "HireAI",
            "routes": ROUTES_CONFIG,
        },
    )

@app.get("/")
def home():
    return {"message":"HireAI backend Running"}

@app.get("/health")
def health_check():
    try:
        client.admin.command("ping")
        return {"database":"connected"}
    except:
        raise HTTPException(status_code=503,detail="Database unavailable")

app.include_router(auth.router,prefix="/auth",tags=["Authentication"])
app.include_router(user.router,prefix="/users")
app.include_router(jobs.router,prefix="/job",tags=["Jobs"])
app.include_router(profile.router,prefix="/profile",tags=["Profile"])
app.include_router(resume.router,prefix="/analyze")
app.include_router(interview.router,prefix="/interview")
app.include_router(applications.router,prefix="/applications")