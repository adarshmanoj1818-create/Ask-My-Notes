import { useEffect, useRef, useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

const SUGGESTIONS = [
  "Summarise this document in five points",
  "What are the key dates in it?",
  "Which skills does it mention?",
];

// The backend sends the same page back more than once, so drop the repeats.
function uniqueSources(sources) {
  const seen = new Set();
  return sources.filter((s) => {
    const key = `${s.source} p.${s.page}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// The AI writes **bold** in its answers. This turns that into real bold text.
function AnswerText({ text }) {
  const parts = text.split("**");
  return (
    <p className="answer-text">
      {parts.map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : part
      )}
    </p>
  );
}

function SparkIcon({ size = 18 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11 2.4c.62 3.62 1.96 4.96 5.58 5.58-3.62.62-4.96 1.96-5.58 5.58-.62-3.62-1.96-4.96-5.58-5.58C8.04 7.36 9.38 6.02 10 2.4z" />
      <path d="M17.4 13.6c.3 1.78.96 2.44 2.74 2.74-1.78.3-2.44.96-2.74 2.74-.3-1.78-.96-2.44-2.74-2.74 1.78-.3 2.44-.96 2.74-2.74z" />
    </svg>
  );
}

function FileIcon({ size = 15 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
}

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]); // { role: "user" | "bot" | "note", text, sources }
  const [asking, setAsking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState([]); // { name, pages: [] }
  const [status, setStatus] = useState({ ready: false, pieces: 0 });

  const fileInput = useRef(null);
  const questionInput = useRef(null);
  const chatEnd = useRef(null);

  // Ask the backend how many pieces it has indexed
  async function checkBackend() {
    try {
      const res = await fetch(`${API}/`);
      if (!res.ok) throw new Error("offline");
      const data = await res.json();
      setStatus({ ready: true, pieces: data.pieces || 0 });
    } catch {
      setStatus({ ready: false, pieces: 0 });
    }
  }

  useEffect(() => {
    checkBackend();
  }, []);

  // Keep the newest message in view (but do not jump on the very first load)
  useEffect(() => {
    if (messages.length === 0 && !asking) return;
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, asking]);

  function addMessage(msg) {
    setMessages((old) => [...old, msg]);
  }

  // Adds a file to the "indexed" list, or remembers a page it was cited on
  function addDocument(name, page) {
    setDocuments((old) => {
      const copy = old.map((doc) => ({ name: doc.name, pages: [...doc.pages] }));
      let doc = copy.find((d) => d.name === name);
      if (!doc) {
        doc = { name: name, pages: [] };
        copy.push(doc);
      }
      if (page && !doc.pages.includes(page)) doc.pages.push(page);
      return copy;
    });
  }

  async function askQuestion() {
    if (!question.trim() || asking) return;
    const myQuestion = question;
    addMessage({ role: "user", text: myQuestion });
    setQuestion("");
    setAsking(true);

    try {
      const res = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: myQuestion }),
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      const sources = data.sources || [];
      addMessage({ role: "bot", text: data.answer, sources: sources });
      sources.forEach((s) => addDocument(s.source, s.page));
    } catch {
      addMessage({
        role: "bot",
        text: "I could not reach the backend. Check that the FastAPI server is running on port 8000.",
      });
    }
    setAsking(false);
  }

  async function uploadPdf(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setUploading(true);
    try {
      const res = await fetch(`${API}/upload`, { method: "POST", body: form });
      if (!res.ok) throw new Error("Upload error");
      const data = await res.json();
      addMessage({ role: "note", text: data.message });
      addDocument(file.name);
      checkBackend();
    } catch {
      addMessage({
        role: "bot",
        text: "That upload did not go through. Try the same file again.",
      });
    }
    setUploading(false);
    input.value = ""; // so the same file can be picked again
  }

  function useSuggestion(text) {
    setQuestion(text);
    questionInput.current?.focus();
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <SparkIcon size={16} />
          </span>
          <span className="brand-text">
            <span className="brand-name">Ask My Notes</span>
            <span className="brand-sub">Answers from your PDFs</span>
          </span>
        </div>

        <label className={uploading ? "upload upload-busy" : "upload"}>
          <span className="upload-icon">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 16V4" />
              <path d="M7.5 8.5 12 4l4.5 4.5" />
              <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
            </svg>
          </span>
          <span className="upload-title">
            {uploading ? "Uploading…" : "Add a PDF"}
          </span>
          <span className="upload-hint">PDF only · indexed on this machine</span>
          <input
            ref={fileInput}
            type="file"
            accept=".pdf"
            hidden
            onChange={uploadPdf}
            disabled={uploading}
          />
        </label>

        <div className="docs">
          <div className="docs-head">
            <h2>Indexed</h2>
            <span className="docs-count">{documents.length}</span>
          </div>

          {documents.length === 0 ? (
            <p className="docs-empty">
              Nothing here yet. Add a PDF and it shows up in this list.
            </p>
          ) : (
            <ul className="doc-list">
              {documents.map((doc) => (
                <li key={doc.name} className="doc">
                  <span className="doc-icon">
                    <FileIcon />
                  </span>
                  <span className="doc-body">
                    <span className="doc-name">{doc.name}</span>
                    <span className="doc-meta">
                      {doc.pages.length
                        ? `cited on page ${
                            [...doc.pages].sort((a, b) => a - b).join(", ")
                          }`
                        : "uploaded"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sidebar-foot">
          <span className={status.ready ? "status status-on" : "status status-off"}>
            <span className="status-dot" />
            {status.ready ? "Backend ready" : "Backend offline"}
          </span>
          <span className="foot-meta">
            {status.pieces} pieces · Groq + ChromaDB
          </span>
        </div>
      </aside>

      <main className="main">
        <header className="chat-head">
          <div className="chat-head-text">
            <h1>Chat</h1>
            <p>Every answer comes only from your documents.</p>
          </div>
          <span className={status.ready ? "chip chip-on" : "chip chip-off"}>
            <span className="chip-dot" />
            {status.ready ? `${status.pieces} pieces ready` : "Offline"}
          </span>
        </header>

        <div className="chat-log">
          <div className="thread">
            {messages.length === 0 && !asking && (
              <div className="empty">
                <span className="empty-mark">
                  <SparkIcon size={24} />
                </span>
                <h2 className="empty-title">
                  Ask anything about <em>your</em> notes
                </h2>
                <p className="empty-text">
                  Upload a PDF, then ask a question. The answer is written only
                  from that document, and the page it came from is shown under
                  every reply.
                </p>
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="suggestion"
                      onClick={() => useSuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="empty-cta"
                  onClick={() => fileInput.current?.click()}
                  disabled={uploading}
                >
                  Choose a PDF
                </button>
              </div>
            )}

            {messages.map((m, i) => {
              if (m.role === "user") {
                return (
                  <div key={i} className="row row-user">
                    <p className="bubble">{m.text}</p>
                  </div>
                );
              }

              if (m.role === "note") {
                return (
                  <div key={i} className="row row-note">
                    <p className="note">{m.text}</p>
                  </div>
                );
              }

              return (
                <div key={i} className="row row-bot">
                  <span className="avatar">
                    <SparkIcon size={13} />
                  </span>
                  <article className="answer-card">
                    <AnswerText text={m.text} />
                    {m.sources && m.sources.length > 0 && (
                      <div className="sources">
                        <p className="sources-label">Sources</p>
                        <ul className="source-list">
                          {uniqueSources(m.sources).map((s) => (
                            <li key={`${s.source}-${s.page}`} className="source">
                              <FileIcon size={12} />
                              <span className="source-name">{s.source}</span>
                              <span className="source-page">p. {s.page}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                </div>
              );
            })}

            {asking && (
              <div className="row row-bot">
                <span className="avatar">
                  <SparkIcon size={13} />
                </span>
                <div className="thinking">
                  <span className="dot" />
                  <span className="dot" />
                  <span className="dot" />
                  <span className="thinking-text">Searching your notes</span>
                </div>
              </div>
            )}

            <div ref={chatEnd} />
          </div>
        </div>

        <div className="composer-wrap">
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion();
            }}
          >
            <input
              ref={questionInput}
              className="composer-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about your notes…"
              aria-label="Your question"
            />
            <button
              className="send"
              type="submit"
              aria-label="Ask"
              disabled={asking || !question.trim()}
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 19V5" />
                <path d="M6 11l6-6 6 6" />
              </svg>
            </button>
          </form>
          <p className="composer-hint">
            Enter to send · answers stay inside your own documents
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;