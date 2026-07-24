# Study Desk — School RAG Assistant

A RAG (Retrieval-Augmented Generation) web app for schools. Students and teachers upload
textbooks, syllabi, and notes (PDF/DOCX/PPTX/TXT); students then ask questions and get
answers grounded only in that material, with clickable sources.

**Stack — 100% free tier:**
- Frontend: React + Vite + Tailwind, hosted on Render Static Site (or Vercel)
- Backend: FastAPI, hosted on Render free Web Service
- Embeddings + answers: Google Gemini free API (`text-embedding-004` + `gemini-2.0-flash`)
- Vector database: Qdrant Cloud free forever cluster (1GB)

```
school-rag/
├── backend/     FastAPI app (upload, chat, document management)
├── frontend/    React app (chat UI, upload sidebar)
└── render.yaml  One-click Render blueprint
```

---

## 1. Get your free API keys (10 minutes)

### Google Gemini (embeddings + answers)
1. Go to https://aistudio.google.com/apikey
2. Sign in with a Google account, click **Create API key**.
3. Copy it — this is `GEMINI_API_KEY`.
4. Free tier limits (Gemini 2.0 Flash, subject to change): generous daily request quota,
   enough for a classroom. If you hit rate limits, the app will simply return a slower
   or failed response — no charge is ever made.

### Qdrant Cloud (vector database)
1. Go to https://cloud.qdrant.io and sign up free.
2. Create a **Free cluster** (1GB storage, no credit card required).
3. From the cluster dashboard, copy the **Cluster URL** (`QDRANT_URL`, looks like
   `https://xxxxx.cloud.qdrant.io`) and generate an **API key** (`QDRANT_API_KEY`).

### Pick a student passcode and a teacher passcode
Two separate codes, not full user accounts:
- `STUDENT_ACCESS_PASSWORD` — give this to students. It lets them ask questions and browse
  materials, but not upload or delete anything.
- `TEACHER_ACCESS_PASSWORD` — give this to teachers/staff only. It unlocks uploading and
  deleting materials, in addition to everything students can do.

Good enough to separate the two roles for a classroom; not meant for sensitive data or as
a substitute for real per-user accounts.

---

## 2. Run it locally first (recommended)

**Backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # then fill in your keys in .env
uvicorn app.main:app --reload --port 8000
```

**Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

Open http://localhost:5173, enter your access password, upload a chapter PDF, and ask a
question about it.

---

## 3. Deploy for free on the internet

### Push to GitHub
```bash
cd school-rag
git init && git add . && git commit -m "Study Desk RAG app"
```
Create a new repo on https://github.com/new, then:
```bash
git remote add origin https://github.com/<you>/school-rag.git
git push -u origin main
```

### Option A — One-click with the Render Blueprint
1. Go to https://render.com, sign up free (no card required for free tier).
2. **New > Blueprint**, connect your GitHub repo. Render reads `render.yaml` and creates
   both services (`school-rag-backend`, `school-rag-frontend`) automatically.
3. When prompted, fill in the env vars marked `sync: false`:
   - Backend: `GEMINI_API_KEY`, `QDRANT_URL`, `QDRANT_API_KEY`, `APP_ACCESS_PASSWORD`,
     and `CORS_ORIGINS` — leave this blank for now, you'll set it after step 4.
   - Frontend: `VITE_API_BASE_URL` — leave blank for now too.
4. Deploy. Once both services are live, copy their URLs from the Render dashboard, e.g.:
   - Backend: `https://school-rag-backend.onrender.com`
   - Frontend: `https://school-rag-frontend.onrender.com`
5. Go back into the **backend** service → Environment → set `CORS_ORIGINS` to your
   frontend URL (`https://school-rag-frontend.onrender.com`) → Save (triggers redeploy).
6. Go into the **frontend** service → Environment → set `VITE_API_BASE_URL` to your
   backend URL → Save (triggers redeploy).
7. Open the frontend URL — you're live.

### Option B — Manual setup (if you skip the blueprint)
**Backend on Render:**
1. New → Web Service → connect repo → set **Root Directory** to `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add the env vars from `backend/.env.example` under the service's Environment tab.
5. Plan: Free.

**Frontend on Render (Static Site) or Vercel:**
- Render: New → Static Site → Root Directory `frontend` → Build command
  `npm install && npm run build` → Publish directory `dist`.
- Vercel: import repo, set root directory to `frontend`, framework preset "Vite" —
  Vercel auto-detects build settings.
- Either way, set `VITE_API_BASE_URL` to your deployed backend URL.
- Set the backend's `CORS_ORIGINS` to match the frontend's final URL.

---

## 4. Using the app

- Open the site — you'll see **Student Login** and **Teacher Login**.
- **Students:** click Student Login, pick your standard (1st–12th), then enter the student
  access code. You land straight in that class's chat — you can ask questions and browse
  the library, but can't upload or delete anything.
- **Teachers:** click Teacher Login, enter the teacher access code, then pick any standard
  from the class picker (which shows how many documents each class already has). Inside a
  classroom, optionally tag an upload with a book/topic (e.g. "Science"), then upload the
  PDF/DOCX/PPTX/TXT — it's chunked, embedded, and indexed automatically under that standard.
  Teachers can also delete outdated documents (e.g. last year's syllabus) any time.
- Either role: ask questions in the chat. Answers cite the source document, page, and
  excerpt — click a source tab to expand it. Use the topic dropdown to narrow answers to
  one book/subject once a class has several uploads.
- "All classes" in the sidebar takes a teacher back to the full picker, and a student back
  to the class-picker they started from.

## 5. Free-tier limits to know

- **Render free web services spin down after ~15 minutes of inactivity.** The first
  request after idle time can take 30-50 seconds to "wake up" — normal, not a bug.
- **Scanned/image-only PDFs** won't extract text (no OCR built in). Use text-based PDFs,
  or export a text layer first.
- **Qdrant free cluster** caps at 1GB — plenty for hundreds of chapters of text, but
  delete old documents each term to stay comfortably under that.
- **Gemini free tier** has daily/per-minute request caps that reset regularly; fine for
  a single classroom's normal usage.

## 6. Extending it later
- Swap the single shared password for real per-student logins if you outgrow it.
- Add OCR (e.g. a free Tesseract step) for scanned textbook pages.
- Add a teacher-only view to see which questions students ask most.
