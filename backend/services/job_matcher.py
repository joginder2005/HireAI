
from database import jobs_collection


# 1. SKILLS MATCHING
def match_skills(candidate_skill, required_skills):

    matched = []
    missing = []

    candidate_skill = [
        s.lower().strip() for s in candidate_skill
    ]

    for skill in required_skills:

        if skill.lower().strip() in candidate_skill:
            matched.append(skill)
        else:
            missing.append(skill)

    score = 0

    if required_skills:
        score = (len(matched) / len(required_skills)) * 100

    return {
        "matched_skills": matched,
        "missing_skills": missing,
        "score": round(score, 2)
    }


# 2. EXPERIENCE MATCHING
def match_experience(candidate_exp, required_exp):

    if required_exp == 0:
        return 100

    if candidate_exp < 0:
        return 0

    score = (candidate_exp / required_exp) * 100

    return round(min(score, 100), 2)


# 3. EDUCATION MATCHING
def match_education(candidate_education, required_education):

    if not required_education:
        return 100

    if not candidate_education:
        return 0

    candidate_education = [
        education.lower().strip()
        for education in candidate_education
    ]

    required_education = required_education.lower().strip()

    for education in candidate_education:

        if required_education in education:
            return 100

    return 0


# 4. FINAL SCORE CALCULATION
def calculate_final_score(
    skills_score,
    experience_score,
    education_score
):

    final_score = (
        skills_score * 0.70 +
        experience_score * 0.20 +
        education_score * 0.10
    )

    return round(final_score, 2)


# 5. MATCH CANDIDATE WITH ONE JOB
def match_candidate_with_job(candidate, job):

    # Skills matching
    skills_result = match_skills(
        candidate.get("skills", []),
        job.get("skills", [])
    )

    # Experience matching
    experience_score = match_experience(
        candidate.get("experience_years", 0),
        job.get("min_experience", 0)
    )

    # Education matching
    education_score = match_education(
        candidate.get("education", []),
        job.get("education_required", "")
    )

    # Final score
    final_score = calculate_final_score(
        skills_result["score"],
        experience_score,
        education_score
    )

    
    return {
        "job_id": str(job["_id"]),
        "job_title": job.get("title"),
        "matched_skills": skills_result["matched_skills"],
        "missing_skills": skills_result["missing_skills"],
        "skills_score": skills_result["score"],
        "experience_score": experience_score,
        "education_score": education_score,
        "final_score": final_score
    }


# 6. GET ALL RECOMMENDED JOBS
def get_matched_jobs(candidate):

    # Fetch active jobs
    jobs = jobs_collection.find({
        "status": "active"
    })

    results = []

    # Match candidate with every job
    for job in jobs:

        result = match_candidate_with_job(
            candidate,
            job
        )

        results.append(result)

    # Highest matching score first
    results.sort(
        key=lambda x: x["final_score"],
        reverse=True
    )

    return results
