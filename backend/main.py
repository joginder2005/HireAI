from fastapi import FastAPI

app=FastAPI(title="HireAI API")

@app.get("/")
def home():
    return {"message":"HireAI backend Running"}
