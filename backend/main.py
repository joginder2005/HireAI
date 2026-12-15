from fastapi import FastAPI,HTTPException
from database import client
from routes import auth
from routes import user
from routes import jobs
from routes import profile,resume
app=FastAPI(title="HireAI API")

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
