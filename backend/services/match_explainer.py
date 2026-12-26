
from google import genai
import os
import json


# Initialize Gemini client
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def explain_job_match(candidate, match_result):

    prompt = f"""
    You are an AI career assistant.

    Explain why this candidate matches the job based
    only on the information provided below.

    Candidate skills:
    {candidate.get("skills", [])}

    Candidate experience:
    {candidate.get("experience_years", 0)}

    Matching result:
    {json.dumps(match_result)}

    Explain:
    1. Why the candidate matches.
    2. Candidate strengths.
    3. Missing skills.
    4. Areas for improvement.

    Do not invent candidate skills or experience.

    Return valid JSON with this exact structure:
    {{
        "strengths": ["string"],
        "weaknesses": ["string"],
        "explanation": "string"
    }}
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config={
                "response_mime_type": "application/json"
            }
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response")

        explanation = json.loads(response.text)

        return {
            "strengths": explanation.get("strengths", []),
            "weaknesses": explanation.get("weaknesses", []),
            "explanation": explanation.get("explanation", "")
        }

    except Exception as e:
        raise RuntimeError(
            f"AI explanation generation failed: {str(e)}"
        ) from e
