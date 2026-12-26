from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)


def generate_embedding(text):
    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=text
    )
    return response.embeddings[0].values


def generate_chunk_embeddings(chunks):
    embedded_chunks = []

    for chunk in chunks:
        embedding = generate_embedding(chunk)

        embedded_chunks.append({
            "text": chunk,
            "embedding": embedding
        })

    return embedded_chunks