# Architecture

## Stack

- **Frontend**: Next.js + TypeScript + Tailwind CSS, installable PWA
  (web + mobile from one codebase)
- **Backend**: Python FastAPI, provider-independent LLM adapter
- **Database**: Supabase PostgreSQL + pgvector for embeddings
- **Storage**: Supabase Storage (or local disk for MVP fallback)
- **AI**: single primary LLM behind an adapter; swap providers via config.
  Speech/OCR/vision only where MVP needs them.

## Repo layout

```
apps/web/        Next.js frontend (PWA)
services/api/    FastAPI backend
supabase/        migrations, schema
docs/            architecture notes
.kiro/           specs, steering, hooks (NEVER gitignore)
tests/
```

## Data model (core tables)

- `sources` — a chat export, document, link, or pasted item (type, origin,
  created_at)
- `items` — atomic units extracted from a source: message, paragraph,
  link, image description (content, sender, timestamp, embedding vector)
- `entities` — people, orgs, links, topics extracted by AI
- `suggestions` — AI-proposed actions (reminders, tags) pending approval
- `conversations`/`messages` — normalized WhatsApp export rows

## Key flows

1. **Ingest**: upload .txt export or item → parse → store raw → enqueue AI
   extraction → embed chunks → write vectors.
2. **Search**: embed query → pgvector similarity + keyword hybrid →
   return items with source context.
3. **Ask Recall**: retrieve top-k grounded chunks → LLM answers with
   citations → render source timeline.
4. **Actions**: extraction detects task/deadline → suggestion row →
   user approves/rejects → only approved actions materialize.

## Constraints

- MVP first: working retrieval loop beats extra features.
- No WhatsApp scraping — official export files only (privacy + ToS safe).
- Provider adapter pattern: never hardcode a model API.
