# Recall OS

**Personal information retrieval — find anything you've ever seen**

Hackathon: Kiroween 2026 | Category: Frankenstein

---

## What it does

Recall OS imports your WhatsApp exports, links, PDFs, images, and pasted text, then
lets you search and ask questions across everything — with every answer grounded in
the original message, sender, and date.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  Browser / Mobile (PWA)                             │
│  Next.js 14 · TypeScript · Tailwind CSS             │
└───────────────────────┬─────────────────────────────┘
                        │ HTTP / REST
┌───────────────────────▼─────────────────────────────┐
│  FastAPI backend  (services/api/)                   │
│  Parser · Extraction · Embedding · Search · Ask     │
└──────────────┬──────────────────────────────────────┘
               │ SQL + pgvector
┌──────────────▼──────────────────────────────────────┐
│  Supabase PostgreSQL 15                             │
│  sources · messages · items (vec 1536) · entities  │
│  suggestions                                        │
└─────────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────┐
│  OpenAI API                                         │
│  GPT-4o (extraction + Q&A) · text-embedding-3-small│
└─────────────────────────────────────────────────────┘
```

## Quick start

### Prerequisites

- Python 3.11+
- Node.js 18+
- A Supabase project (free tier works)
- An OpenAI API key

### 1. Backend

```bash
cd services/api
cp .env.example .env
# Edit .env with your OPENAI_API_KEY, SUPABASE_URL, etc.
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Database

In the Supabase SQL editor (or via psql):

```sql
-- paste contents of supabase/migrations/001_initial_schema.sql
```

### 3. Frontend

```bash
cd apps/web
cp .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Demo script

1. Export a WhatsApp chat: **Chat > More > Export Chat > Without Media** (saves a .txt file).
2. Open Recall OS and upload the .txt file.
3. Wait a few seconds for extraction and embedding to complete.
4. In the Ask box, type: **"what was the internship link sent last month?"**
5. Recall OS returns the answer with the original message, sender name, and date.

## Repo layout

```
apps/web/          Next.js 14 frontend (PWA)
services/api/      FastAPI backend
supabase/          SQL migrations
docs/              Architecture notes
tests/             Top-level tests
.kiro/             Specs, steering, hooks (never gitignored)
```

## License

See LICENSE.
