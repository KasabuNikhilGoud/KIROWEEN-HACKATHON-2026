---
inclusion: always
---
# Tech stack (all free tiers)
- Dashboard: Vite + React 19 + TypeScript + Tailwind v4 (apps/web). UI primitives in shadcn / 21st.dev style.
- Auth: Supabase Auth, Google provider. Without env vars the dashboard runs in Demo Mode.
- DB: Supabase Postgres + pgvector + full-text search (supabase/migrations).
- Embeddings: Gemini text-embedding-004 free tier (optional; falls back to full-text).
- MCP server: Node 20 + @modelcontextprotocol/sdk, stdio (apps/mcp-server).
- Hosting: Vercel Hobby or Netlify free for apps/web.
- Tests: Vitest (`npm test` in apps/web).
Rules: strict TypeScript, no `any`; every table has RLS; secrets only in .env, never committed; service key only in the MCP server, never in apps/web.
