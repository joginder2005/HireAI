import os
from datetime import datetime, timezone
from dotenv import load_dotenv
from google import genai
from database import resume_chunks_collection
from services.chunking_service import chunk_text
from services.embedding_service import generate_embedding, generate_chunk_embeddings

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)


def store_resume_chunks(candidate_id: str, resume_text: str):
    #  Resume text ko chhote chunks mein divide
    chunks = chunk_text(resume_text)

    if not chunks:
        return 0

    #  Har chunk ka vector embedding generate 
    embedded_chunks = generate_chunk_embeddings(chunks)

    #  Purane chunks delete 
    resume_chunks_collection.delete_many({"candidate_id": str(candidate_id)})

    #  MongoDB documents
    documents = []
    for index, item in enumerate(embedded_chunks):
        documents.append({
            "candidate_id": str(candidate_id),
            "chunk_index": index,
            "text": item["text"],
            "embedding": item["embedding"],
            "created_at": datetime.now(timezone.utc)
        })

    #  Saare chunks ek saath insert 
    if documents:
        resume_chunks_collection.insert_many(documents)

    return len(documents)


def retrieve_relevant_chunks(candidate_id: str, question: str, limit: int = 3):
    #  Recruiter ke sawaal ko bhi vector embedding 
    question_embedding = generate_embedding(question)

    # MongoDB Atlas Vector Search pipeline 
    pipeline = [
        {
            "$vectorSearch": {
                "index": "vector_index",
                "path": "embedding",
                "queryVector": question_embedding,
                "numCandidates": 20,
                "limit": limit,
                "filter": {
                    "candidate_id": str(candidate_id)
                }
            }
        },
        {
            "$project": {
                "_id": 0,
                "text": 1,
                "chunk_index": 1,
                "score": {"$meta": "vectorSearchScore"}
            }
        }
    ]

    results = list(resume_chunks_collection.aggregate(pipeline))
    return results


def ask_resume_question(candidate_id: str, question: str):
    #  Top 3 relevant resume chunks 
    relevant_chunks = retrieve_relevant_chunks(candidate_id, question, limit=3)

    if not relevant_chunks:
        return {
            "answer": "No indexed resume data found for this candidate.",
            "sources": []
        }

    # Retrieved chunks ko jod kar context 
    context = "\n\n---\n\n".join([chunk["text"] for chunk in relevant_chunks])

    #  Gemini ko strict prompt do taaki woh sirf resume ke basis par jawaab 
    prompt = f"""
You are an AI recruitment assistant for HireAI.
Answer the recruiter's question strictly based on the provided candidate resume excerpts.
If the answer is not mentioned in the excerpts, clearly state: "The candidate's resume does not mention this information."
Do not assume or invent facts outside the given context.

Resume Context:
{context}

Recruiter Question:
{question}
"""

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return {
        "answer": response.text.strip(),
        "sources": relevant_chunks
    }