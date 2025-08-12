
from fastapi import FastAPI, Request, UploadFile, File, Form, status
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import os
import base64
import json
import httpx
from typing import Optional
import numpy as np
import asyncio
from dotenv import load_dotenv


load_dotenv()

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set. Please set it in your environment.")


app = FastAPI()
# Serve static files
frontend_static = os.path.abspath(os.path.join(os.path.dirname(__file__), '../frontend/static'))
app.mount("/static", StaticFiles(directory=frontend_static), name="static")



# Serve static files
frontend_static = os.path.abspath(os.path.join(os.path.dirname(__file__), '../frontend/static'))
app.mount("/static", StaticFiles(directory=frontend_static), name="static")

@app.get("/")
async def serve_index():
    return FileResponse(os.path.join(frontend_static, "index.html"))


# In-memory store for resume data (for demo; use DB in production)
resume_data = {}

# --- RAG: Resume chunking, embedding, and retrieval ---
resume_chunks = []
resume_embeddings = []

# Helper: chunk text
def chunk_text(text, chunk_size=500, overlap=100):
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks

# Helper: get embedding from Gemini (text-embedding-gecko)
async def get_gemini_embedding(text):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/embedding-001:embedContent?key={GEMINI_API_KEY}"
    payload = {"model": "models/embedding-001", "content": {"parts": [{"text": text}]}}

# --- RAG: Resume retrieval based on question ---
# Helper: retrieve relevant resume context
async def retrieve_resume_context(question, top_n=3):
    # Step 1: Embed the question
    question_embedding = await get_gemini_embedding(question)
    if not question_embedding:
        return None

    # Step 2: Find the most similar resume chunks
    similarities = []
    for i, chunk in enumerate(resume_embeddings):
        sim = np.dot(question_embedding, chunk)  # Cosine similarity
        similarities.append((i, sim))
    similarities = sorted(similarities, key=lambda x: x[1], reverse=True)

    # Step 3: Retrieve and return the top N most relevant chunks
    top_chunks = [resume_chunks[i] for i, _ in similarities[:top_n]]
    return " ".join(top_chunks)

# --- Resume Upload API ---
from fastapi import status
@app.post("/api/upload_resume")
async def upload_resume(resume: UploadFile = File(...)):
    try:
        content = await resume.read()
        text = content.decode(errors="ignore")
        # Simple text extraction for .txt/.md, fallback for others
        if resume.filename.endswith((".txt", ".md")):
            resume_text = text
        else:
            # For .pdf/.docx, just store as-is (improve with textract in prod)
            resume_text = text
        global resume_chunks, resume_embeddings
        resume_chunks = chunk_text(resume_text)
        # Get embeddings for each chunk
        resume_embeddings = []
        for chunk in resume_chunks:
            emb = await get_gemini_embedding(chunk)
            if emb:
                resume_embeddings.append(emb)
        return {"status": "Resume uploaded and processed for RAG."}
    except Exception as e:
        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content={"status": f"Resume upload failed: {str(e)}"})
# Helper: safe Gemini API call with timeout and error handling
async def safe_gemini_call(url, payload, timeout=20):
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(url, json=payload)
            if response.status_code == 200:
                result = response.json()
                reply = result.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text', '')
                return reply or None
            else:
                return None
    except (httpx.RequestError, httpx.TimeoutException, asyncio.TimeoutError):
        return None

@app.post("/api/chat")
async def chat(request: Request, image: Optional[UploadFile] = File(None), message: Optional[str] = Form(None)):
    def is_resume_question(msg):
        keywords = ["resume", "cv", "experience", "education", "skills", "project", "work history", "qualification", "about me", "profile", "yourself", "background"]
        msg_lower = (msg or "").lower()
        return any(kw in msg_lower for kw in keywords)

    if image:
        image_bytes = await image.read()
        image_b64 = base64.b64encode(image_bytes).decode()
        url = f"https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro-latest:generateContent?key={GEMINI_API_KEY}"
        payload = {
            "contents": [{
                "parts": [
                    {"text": message or "Describe this image."},
                    {"inline_data": {"mime_type": image.content_type, "data": image_b64}}
                ]
            }]
        }
        reply = await safe_gemini_call(url, payload)
        if reply:
            return {"reply": reply}
        else:
            return {"reply": "[Gemini Vision error or timeout. No answer returned.]"}
