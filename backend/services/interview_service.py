import os
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel, Field
from typing import List

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)


class InterviewQuestion(BaseModel):
    question: str = Field(..., description="The interview question to ask the candidate")
    expected_focus: str = Field(..., description="What key points or concepts the recruiter should look for in the answer")
    difficulty: str = Field(..., description="Easy, Medium, or Hard")


class InterviewQuestionsResponse(BaseModel):
    technical_questions: List[InterviewQuestion]
    project_questions: List[InterviewQuestion]
    hr_questions: List[InterviewQuestion]


def generate_interview_questions(
    job_title: str,
    job_description: str,
    resume_text: str
) -> InterviewQuestionsResponse:
    prompt = f"""
You are a senior technical interviewer and hiring manager at HireAI.
Generate personalized, high-signal interview questions based on the Job Details and the Candidate's Resume below.

Rules:
- Generate 4 Technical Questions tailored to the overlap/gaps between the job requirements and candidate's skills.
- Generate 3 Project-Based Questions referencing specific projects or experience from the candidate's resume.
- Generate 2 Behavioral/HR Questions relevant to the role.
- For each question, include what the interviewer should look for (`expected_focus`) and difficulty (`Easy`, `Medium`, or `Hard`).

Job Title: {job_title}
Job Description:
{job_description}

Candidate Resume:
{resume_text}
"""

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_schema": InterviewQuestionsResponse,
        },
    )

    return response.parsed