Built by Adarsh Manoj (MCA, Adi Shankara Institute of Engineering and Technology) as part of the TECHYSPOT AI and Agentic Systems workshop, December 2026.

# Ask My Notes

Ask questions about your own PDFs and get answers with the exact sources.

Upload a document, ask anything, and the app answers using only what is inside that document.

## Features
- Upload one or more PDFs (resume, notes, reports)
- Ask a question in plain English
- Answer generated only from your documents
- Source chunks shown under every answer

## Tech stack
- Backend: Python, FastAPI, uvicorn
- Search: ChromaDB vector store over 800-character chunks
- LLM: Groq
- Frontend: React + Vite

## Run it locally

### 1. Backend
    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt

Create a file named .env inside backend with one line:
    GROQ_API_KEY=your_key_here

Then start the backend:
    uvicorn main:app --reload

Backend runs at http://localhost:8000

### 2. Frontend
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173



## Note
You need your own free Groq API key from https://console.groq.com/keys
## Screenshot

![Ask My Notes](IMG-20261216-WA0049.jpg)
