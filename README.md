# AIVOA — AI-Powered Customer Complaint Management System

A pharmaceutical manufacturing QMS customer-complaint intake module. The left
panel (**Log Customer Complaint**) is a read-only form — it is *never* filled
manually. All data enters through the right panel (**AI Complaint Intake
Assistant**), which understands free-text chat, corrections, and uploaded
documents/emails, and both fills and edits the form using an LLM-driven
LangGraph agent.

Built for the AIVOA Round 1 Full Stack Developer Assessment.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React + Redux (Redux Toolkit), Vite, Tailwind CSS, Google Inter font |
| Backend | Python, FastAPI |
| AI Agent | LangGraph |
| LLM | Groq — `gemma2-9b-it` (primary), `llama-3.3-70b-versatile` (fallback on repeated JSON-parse failure) |
| Database | PostgreSQL (SQLAlchemy ORM) — MySQL also supported, see note below |

---

## Project Structure

```
aivoa-complaint-system/
├── docker-compose.yml        # local Postgres
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entrypoint
│   │   ├── config.py          # env-based settings
│   │   ├── database.py        # SQLAlchemy engine/session
│   │   ├── models.py          # Complaint, ChatMessage ORM models
│   │   ├── schemas.py         # Pydantic I/O schemas
│   │   ├── routers/
│   │   │   └── complaints.py  # all REST endpoints
│   │   ├── agent/             # LangGraph agent
│   │   │   ├── state.py       # AgentState shared across nodes
│   │   │   ├── graph.py       # StateGraph wiring
│   │   │   ├── nodes.py       # intent / extract / risk / merge / respond nodes
│   │   │   ├── prompts.py     # all prompt templates
│   │   │   └── llm.py         # Groq client wrapper (JSON-mode + retry/fallback)
│   │   └── services/
│   │       ├── document_parser.py     # PDF / DOCX / EML / TXT text extraction
│   │       └── complaint_service.py   # non-destructive merge, duplicate & completeness checks
│   ├── sample_documents/      # sample complaint PDF + EML for the demo
│   ├── alembic/               # optional DB migrations (create_all also works for local dev)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── store/              # Redux Toolkit slices + cross-slice thunks
    │   ├── api/client.js        # axios wrapper for all backend calls
    │   └── components/
    │       ├── ComplaintForm/   # left panel (read-only form, section by section)
    │       └── AICopilot/       # right panel (dropzone, progress bar, chat)
    └── package.json
```

---

## How It Maps to the Assignment

### 1. Log Complaint Tool
Type a natural-language complaint into the chat input (bottom of the right
panel). The LangGraph agent classifies intent as `new_complaint`, extracts
structured fields via the Groq LLM, reasons about severity/priority/next
action, and returns a patch that fills the left form — all in one round trip.

### 2. Edit Complaint Tool
Send a follow-up message like *"sorry, the batch number is BMX24602 and the
affected quantity is 48 capsules."* The agent classifies this as
`edit_complaint`, extracts **only** the mentioned fields, and merges them into
the existing complaint — every other field is left untouched
(`apply_patch` in `complaint_service.py` guarantees this).

### 3. Document Extraction Tool
Drag & drop (or click to browse) a PDF/DOCX/TXT/EML file, or use "Paste
Complaint Text / Email." The backend extracts raw text
(`document_parser.py`), feeds it through the same extraction + risk-reasoning
nodes, and populates the form. You can keep refining it afterward with plain
chat messages, exactly like the edit tool.

Two ready-to-use sample documents are included in `backend/sample_documents/`:
- `metformin_complaint.pdf` — API batch discoloration complaint
- `amoxicillin_complaint.eml` — retail pharmacy capsule discoloration complaint

### Bonus Features Implemented
- **Complaint Completeness Checker** — `GET /complaints/{id}/completeness`, surfaced automatically when clicking "Save Complaint."
- **Duplicate Complaint Detection** — `GET /complaints/{id}/duplicates`, flags complaints sharing a batch/lot number or a near-identical product name + complaint type.

---

## LangGraph Agent Design

```
START
  │
  ▼
intent_classifier ──(general_question)──────────────────────────► respond ─► END
  │
  └─(new_complaint / edit_complaint / doc_extraction)
       │
       ▼
   extract_fields ─► risk_reasoning ─► merge_state ─► respond ─► END
```

- **intent_classifier** — routes based on the message + whether the complaint already has data. Document uploads always skip straight to extraction.
- **extract_fields** — given the *current* complaint state + new chat/document text, the LLM returns only the fields it wants to add/change, as strict JSON (never the full object) — this is what makes edits additive rather than destructive.
- **risk_reasoning** — a second, separate LLM call reasons about `initial_severity`, `priority`, `suggested_next_action`, and a one-line `risk_reasoning`, only once there's enough product/description context to reason about.
- **merge_state** — pure Python, patches only changed keys, tracks `updated_fields` for the UI's highlight animation.
- **respond** — generates the natural-language chat reply confirming what changed.

JSON reliability: `llm.py` strips stray code fences, retries on parse failure with an increasingly strict reminder, and escalates to `llama-3.3-70b-versatile` on the final retry if `gemma2-9b-it` keeps failing.

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL (or run the provided `docker-compose.yml`)
- A Groq API key: https://console.groq.com/keys

### 1. Database
```bash
docker compose up -d
```
This starts Postgres on `localhost:5432` with the credentials already wired into `backend/.env.example`.

> **Using MySQL instead?** Swap `DATABASE_URL` in `.env` to a `mysql+pymysql://...` URL, `pip install pymysql`, and replace the `UUID` import in `app/models.py` (`sqlalchemy.dialects.postgresql`) with a portable `CHAR(36)`/`String` based UUID column, since native `UUID` types differ between engines.

### 2. Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and set GROQ_API_KEY=your_actual_key

uvicorn app.main:app --reload --port 8000
```
Tables are auto-created on startup via `Base.metadata.create_all` — no migration step required for local dev. The API will be live at `http://localhost:8000` (interactive docs at `/docs`).

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:8000, adjust if needed
npm run dev
```
Open `http://localhost:5173` in your browser. A new complaint session is created automatically on page load.

### 4. Try it out
1. Type: *"Apollo Pharmacy reported discolored capsules in Amoxicillin capsules 500 mg"* → watch the form populate.
2. Follow up: *"sorry, the batch number is BMX24602 and the affected quantity is 48 capsules"* → only those fields update.
3. Drag in `backend/sample_documents/metformin_complaint.pdf` → the form re-populates from the document, risk assessment included.
4. Click **Save Complaint** → status flips to "Under Investigation"; if mandatory fields are missing, you'll see exactly which ones.

---

## Notes on Design Decisions
- The left form is intentionally rendered as **read-only** (`FormField.jsx`) — matching the assignment's hard requirement that it must never be filled by hand.
- Extraction/edit share **one LangGraph subgraph** (`extract_fields → risk_reasoning → merge_state`) rather than three separate tools, since the underlying reasoning is identical — only the *intent* and *input source* differ. This keeps the graph simple and the merge logic centralized in one place.
- `risk_reasoning` is skipped (cheap short-circuit) when there isn't yet enough product/description context, to avoid wasting LLM calls and to avoid the model hallucinating a severity from nothing.
- Chat history and complaint fields are persisted per complaint `id` in Postgres, so a page refresh doesn't lose progress (`GET /complaints/{id}` + `GET /complaints/{id}/messages` reload state).
http://127.0.0.1:8000/docs#/ : FAST api