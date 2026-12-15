from services.resume_analyzer import analyze_resume

sample_resume = """
Rahul Sharma
Email: rahul@example.com

Skills: Python, FastAPI, MongoDB

Education: BE Computer Science

Projects:
AI Recruitment Platform
"""

result = analyze_resume(sample_resume)

print(result.model_dump())
