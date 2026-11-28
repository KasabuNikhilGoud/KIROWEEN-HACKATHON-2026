# 👻 Haunt — Memory OS for AI Coding Agents

> **Your AI forgets everything. Haunt remembers.**

Built for **Kiroween 2026 Hackathon** · Category: **Frankenstein** · License: MIT

---

## What is Haunt?

Every time you start a new session with an AI coding agent (Kiro, Cursor, Claude, etc.), it starts from zero — it forgets every decision you made, every bug you fixed, every preference you set. You end up re-explaining the same things over and over, and agents repeat the same mistakes.

**Haunt fixes that.**

Haunt gives AI agents a shared, persistent memory over **MCP (Model Context Protocol)**. Agents save decisions and fixes as "memories", recall them in future sessions automatically, and you manage everything in a spooky Halloween-themed dashboard.

---

## How It Works

```
AI Agent works on your code
        ↓
  Agent calls remember() over MCP
  (saves decisions, bug fixes, preferences)
        ↓
  Stored in Postgres + pgvector (Supabase)
        ↓
  Next session → agent calls recall() automatically
  → finds the exact fix from last time
        ↓
  You see & manage everything in the dashboard
```

---

## The Dashboard — 3 Sections

| Section | What it does |
|---|---|
| 👻 **Graveyard** | All memories — glow when recently recalled, fade after 30 days of no use |
| 🕯️ **Seance** | Ask "why did we pick Postgres?" — get a cited answer from past memories |
| 🩸 **Hauntings** | Conflicting memories flagged automatically — resolve in one click |

---

## MCP Tools (what agents call)

| Tool | Description |
|---|---|
| `remember` | Save a decision / bug fix / preference / spec |
| `recall` | Find relevant past memories before fixing a bug or making a decision |
| `forget` | Delete (exorcise) a memory by ID |
| `list_hauntings` | List all open memory conflicts for a human to resolve |

---

## Tech Stack — All Free Tiers

| Layer | Technology |
|---|---|
| Frontend | Vite + React 19 + TypeScript + Tailwind v4 |
| Auth | Supabase Auth (Google sign-in) |
| Database | Supabase Postgres + pgvector + full-text search |
| Embeddings | Gemini text-embedding-004 (free, optional — falls back to full-text) |
| MCP Server | Node.js 20 + `@modelcontextprotocol/sdk` (stdio) |
| Hosting | Vercel Hobby / Netlify free tier |
| Tests | Vitest |

---

## Project Structure

```
haunt/
├── apps/
│   ├── web/                    ← Dashboard (Vite + React + Tailwind)
│   │   └── src/
│   │       ├── pages/          ← Graveyard, Seance, Hauntings
│   │       ├── components/     ← MemoryCard, UI primitives
│   │       └── lib/            ← store, supabase, score, types, demo-data
│   └── mcp-server/             ← MCP server (remember / recall / forget / list_hauntings)
│       └── src/
│           ├── index.ts        ← 4 MCP tools
│           └── embed.ts        ← Gemini embeddings
├── supabase/
│   └── migrations/
│       └── 001_init.sql        ← Schema + RLS + hybrid recall SQL function
├── .kiro/
│   ├── specs/                  ← memory-core · mcp-server · dashboard specs
│   ├── steering/               ← product · tech · design · structure · rules
│   └── hooks/                  ← 5 agent hooks (auto-remember, recall-before-fix, etc.)
├── .agents/skills/             ← Reusable agent skills
├── docs/                       ← Judging strategy, build plan, pitch deck, write-up
├── media/                      ← Demo video (upload to YouTube, not pushed to git)
├── .env.example                ← Root env template
└── LICENSE                     ← MIT
```

---

## Run It — Zero Setup (Demo Mode)

No database, no login, no API keys needed. Works instantly:

```bash
cd apps/web
npm install
npm run dev
```

Opens at `http://localhost:5173` with demo data — all 3 sections fully working.

---

## Run It — With Real Data

### Step 1 — Supabase (free)

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in the SQL editor:
   ```sql
   -- paste contents of supabase/migrations/001_init.sql
   ```
3. Enable Google OAuth in Authentication → Providers

### Step 2 — Dashboard

```bash
cd apps/web
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### Step 3 — MCP Server

```bash
cd apps/mcp-server
cp .env.example .env
# fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, HAUNT_PROJECT_ID
npm install
npm run build
```

Connect it in Kiro / Cursor via `.kiro/settings/mcp.json`.

### Step 4 — Tests

```bash
cd apps/web
npm test
```

---

## How I Built This with Kiro

This project was built spec-first using Kiro's agent features:

- **3 Specs** — `memory-core`, `mcp-server`, `dashboard` — each with requirements → design → tasks
- **5 Steering docs** — `product.md`, `tech.md`, `design.md`, `structure.md`, `kiroween-rules.md` — always loaded as context
- **5 Agent Hooks** — auto-remember decisions on commit, recall before fixing bugs, run tests on save, sync README, log write-up
- **MCP dogfooding** — Kiro used Haunt's own MCP server while building Haunt — it remembered its own decisions and past fixes in real time

---

## The "Wow" Demo Moment

> Agent hits a bug → calls `recall("CORS error")` → finds the exact fix from 3 sessions ago → fixes it in seconds without you explaining anything.

That's the live demo. Run it in Demo Mode, show the Graveyard, trigger a Haunting resolution, and ask a question in Seance.

---

## Hackathon Info

- Event: [Kiroween 2026](https://kiro.dev)
- Category: Frankenstein
- Hashtag: `#hookedonkiro`
- Built by: **Kasabu Nikhil Goud**

---

## License

MIT — see [LICENSE](LICENSE)
