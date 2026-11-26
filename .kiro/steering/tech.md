# Tech Stack

## Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **PWA**: next-pwa
- **Testing**: Jest + @testing-library/react

## Backend
- **Framework**: Python FastAPI
- **Language**: Python 3.11+
- **Validation**: Pydantic v2
- **HTTP**: uvicorn
- **Linting**: ruff

## Database
- **Platform**: Supabase (PostgreSQL 15)
- **Vector search**: pgvector (1536-dim, ivfflat index)
- **Keyword search**: tsvector/tsquery
- **SDK**: supabase-py

## AI / LLM
- **Extraction & Q&A**: OpenAI GPT-4o (via LLM adapter)
- **Embeddings**: OpenAI text-embedding-3-small (1536 dim)
- **Adapter**: Provider-independent adapter (swap via LLM_PROVIDER env var)
- **Supported providers**: openai, anthropic (stub)

## Storage
- **Files**: Supabase Storage (MVP fallback: local disk)

## Environment variables
- OPENAI_API_KEY, LLM_PROVIDER, LLM_MODEL, EMBEDDING_MODEL
- SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, DATABASE_URL
- NEXT_PUBLIC_API_URL
