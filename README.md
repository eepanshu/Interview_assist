# Agentic AI Interview Assistant

A professional, full-stack AI-powered interview assistant with resume upload, chat, live transcription, and image/screenshot understanding using Gemini 1.5 Vision.

## Features
- Upload your resume (PDF, DOCX, TXT)
- Chat with AI (Gemini 1.5 Vision) about your resume, coding, or screenshots
- Live audio transcription (Whisper API)
- Screen share and screenshot analysis
- Modern, professional UI (Tailwind CSS)

## Setup
1. Clone this repo
2. Copy `.env.example` to `.env` and add your Gemini API key
3. Install Python dependencies:
   ```sh
   pip install -r backend/requirements.txt
   pip install numpy
   ```
4. Run the backend:
   ```sh
   cd backend
   uvicorn main:app --reload
   ```
5. Open `http://localhost:8000` in your browser

## Environment Variables
- `GEMINI_API_KEY`: Your Google Gemini API key (with vision access)

## Troubleshooting
- If you see `ModuleNotFoundError: No module named 'numpy'`, run `pip install numpy`.
- If you see `RuntimeError: GEMINI_API_KEY environment variable not set`, create a `.env` file with your key as shown in `.env.example`.

## Security
- Never commit your real `.env` file or API keys to GitHub.
- `.env` is in `.gitignore` by default.

## License
MIT
