from services.job_matcher import match_skills

candidate_skills = ["Java", "Python", "SQL", "React"]

required_skills = [
    "Python",
    "Java",
    "Spring Boot",
    "SQL",
    "Docker"
]

result = match_skills(candidate_skills, required_skills)

print(result)
