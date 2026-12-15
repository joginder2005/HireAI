from utils.llm import client
from google.genai import errors

try:
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Explain LLM in simple Hinglish"
    )

    print(response.text)

except errors.ServerError as e:
    print("Gemini server temporarily unavailable:", e)

except errors.ClientError as e:
    print("Client/API request error:", e)
