# Ask My Notes

Ask questions about your own PDFs and get answers with the exact sources.

Upload a document, ask anything, and the app answers using only what is inside that document.

## Features
- Upload one or more PDFs (resume, notes, reports)
- Ask a question in plain English
- Answer generated only from your documents
- Source chunks shown under every answer

## Tech stack
- Backend: Python, FastAPI, PDF parsing, vector search over text chunks
- LLM: Groq API
- Frontend: React + Vite

## Run it locally

### 1. Backend
    cd backend
    python -m venv venv
    venv\Scripts\Activate.ps1
    pip install -r requirements.txt

Create a file named .env inside backend with one line:
    GROQ_API_KEY=your_key_here

Then start the backend:
    python -m uvicorn main:app --reload

Backend runs at http://localhost:8000

### 2. Frontend
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## Screenshot

![Ask My Notes](screenshot.png)

## Note
You need your own free Groq API key from https://console.groq.com/keys
