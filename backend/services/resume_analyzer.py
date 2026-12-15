import json

from utils.llm import client
from schemas.resume_schema import ResumeAnalysis

def analyze_resume(resume_text:str):
    prompt = f"""
    You are an expert resume analyzer.

    Analyze the following resume and extract information.

    Rules:
    1. Extract only information present in the resume.
    2. Do not invent missing information.
    3. If information is missing, use null or an empty list.
    4. Return valid JSON only.

    Resume:
    {resume_text}
    """

    response=client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_schema": ResumeAnalysis
        }
    )
    #json into python dictinary
    data=json.loads(response.text)
    return ResumeAnalysis.model_validate(data)
