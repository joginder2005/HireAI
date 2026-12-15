from google import genai
import os

api_key=os.getenv("GEMINI_API_KEY")
client=genai.Client(api_key)


def generate_embedding(text):

    response=client.models.embed_content(
        model="gemini-embedding-001",
        context=text
    )
