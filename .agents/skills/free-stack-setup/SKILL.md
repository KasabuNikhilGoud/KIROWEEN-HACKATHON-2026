---
name: free-stack-setup
description: Use when setting up Supabase, Google sign-in, Gemini or hosting — all on free tiers.
---
# Free setup
1. Supabase (free): new project → SQL editor → run supabase/migrations/001_init.sql. Insert one row in projects (owner = your user after first login) and copy its id → HAUNT_PROJECT_ID.
2. Google sign-in: Google Cloud Console → OAuth client (Web) → redirect `https://<project>.supabase.co/auth/v1/callback`. Paste client id/secret in Supabase → Auth → Providers → Google. Add your site URL in Auth → URL configuration.
3. Gemini key (free): aistudio.google.com → Get API key → GEMINI_API_KEY (MCP server only).
4. Dashboard env (apps/web/.env): VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY. Deploy apps/web on Vercel (root dir apps/web, build `npm run build`, output `dist`).
5. MCP server env: SUPABASE_URL, SUPABASE_SERVICE_KEY (keep secret!), HAUNT_PROJECT_ID, GEMINI_API_KEY. `npm run build` then Kiro picks it up from .kiro/settings/mcp.json.
