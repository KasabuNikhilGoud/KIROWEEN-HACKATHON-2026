# Recall OS — Architecture

## Stack choices

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind | Single codebase for web and installable PWA. App Router colocates server and client components. |
| Backend | Python FastAPI | Async-first, great Pydantic integration, easy background tasks. |
| Database | Supabase PostgreSQL 15 + pgvector | Managed Postgres with vector search built in; no extra vector DB to operate. |
| AI/LLM | OpenAI GPT-4o + text-embedding-3-small | Strong extraction quality; 1536-dim embeddings work well with ivfflat index. |
| Provider adapter | Custom abstract base | Swap LLM_PROVIDER env var to switch between openai and anthropic without touching business logic. |

## Key data flow

```
Upload (.txt / PDF / image / text)
  |
  v
[Ingest endpoint]  -->  sources row (processing_status = pending)
  |
  v
[Parser service]  -->  messages rows (WhatsApp) or item rows (other)
  |
  v
[Extraction job]  -->  entities rows + suggestions rows
  |
  v
[Embedding job]  -->  items.embedding filled (vector 1536)
  |
  v
[Search / Ask]  <--  pgvector cosine + tsvector keyword hybrid
  |
  v
[Answer with citations]  -->  source timeline returned to client
  |
  v
[Action suggestions]  -->  human reviews, approves/rejects
```

## Provider adapter pattern

All LLM calls go through `app.providers.LLMProvider` (abstract base). The concrete
implementation (`OpenAIAdapter`, `AnthropicAdapter`) is chosen at startup from the
`LLM_PROVIDER` env var. No direct SDK calls appear in business logic or routes.

```
app/providers/
  base.py           <- LLMProvider ABC (complete, embed)
  openai_adapter.py <- OpenAI implementation
  anthropic_adapter.py <- Anthropic stub
  __init__.py       <- get_provider() factory
```

## DB schema overview

- **sources** — one row per imported file or pasted item. `processing_status` tracks
  the pipeline stage.
- **messages** — normalized WhatsApp rows linked to a source.
- **items** — atomic searchable units with a 1536-dim embedding vector. All search
  runs against this table.
- **entities** — extracted people, links, tasks, decisions, etc.
- **suggestions** — AI-proposed reminders/tags awaiting human approval.

Indexes:
- `idx_items_embedding` — ivfflat cosine index (100 lists) for ANN search.
- `idx_items_content_fts` — GIN tsvector index for keyword search.
- `idx_sources_user_id`, `idx_messages_source_id`, etc. — foreign-key traversal.

## How to run locally

### Backend

```bash
cd services/api
cp .env.example .env          # fill in real keys
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd apps/web
cp .env.local.example .env.local
npm install
npm run dev
```

### Database

Apply the migration via Supabase dashboard SQL editor or:

```bash
psql "$DATABASE_URL" -f supabase/migrations/001_initial_schema.sql
```
