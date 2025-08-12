# Agentic AI Interview Assistant Backend

This is the FastAPI backend for the agentic AI interview assistant. It provides endpoints for:
- Resume upload and parsing
- Chat (AI orchestration)
- Code execution (Judge0)
- Audio transcription (Whisper API)

## Setup

1. Create a virtual environment:
   ```sh
   python -m venv venv
   ```
2. Activate the environment and install dependencies:
   ```sh
   pip install fastapi uvicorn python-multipart aiohttp httpx
   ```
3. Run the server:
   ```sh
   uvicorn main:app --reload
   ```

---

## Folder Structure
- `main.py` - FastAPI entrypoint
- `resume_parser/` - Resume parsing logic
- `ai_orchestration/` - AI chat logic
- `code_runner/` - Code execution logic
- `audio_transcription/` - Speech-to-text logic
- `db/` - Database models and logic
