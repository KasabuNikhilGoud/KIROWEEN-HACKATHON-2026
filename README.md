<div align="center">
  <img src="./assets/banner.png" alt="Haunt — Memory OS for AI Coding Agents" width="100%" />
</div>

# 👻 Haunt — Memory OS for AI Coding Agents

> **Your AI forgets everything. Haunt remembers.**

**Kiroween 2026 Hackathon** · Category: **Frankenstein** · Built by: Kasabu Nikhil Goud · License: MIT

---

## The Problem

Every AI coding agent — Kiro, Cursor, Claude — starts each session from zero.  
It forgets every decision you made, every bug you already fixed, every preference you set.  
You re-explain. It repeats the same mistakes. Every. Single. Session.

## The Solution

Haunt gives AI agents a **shared, persistent memory over MCP**.  
Agents call `remember()` to save decisions and fixes. They call `recall()` before touching anything.  
You see and manage every memory in a spooky dashboard — and it runs in Demo Mode with zero setup.

---

## Live Demo — Run in 30 Seconds

No database. No login. No API keys. Works right now:

```bash
cd apps/web
npm install
npm run dev
# opens at http://localhost:5173 — fully working with demo data
```

---

## How Haunt Works

```
┌─────────────────────────────────────────────────────────┐
│  AI Agent (Kiro / Cursor / Claude)                      │
│  calls remember() · recall() · forget() over MCP        │
└────────────────────────┬────────────────────────────────┘
                         │ stdio MCP
┌────────────────────────▼────────────────────────────────┐
│  Haunt MCP Server  (apps/mcp-server/)                   │
│  Node.js 20 · @modelcontextprotocol/sdk                 │
└────────────────────────┬────────────────────────────────┘
                         │ SQL + pgvector
┌────────────────────────▼────────────────────────────────┐
│  Supabase Postgres + pgvector                           │
│  hybrid recall = vector similarity × recency × importance│
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│  Dashboard  (apps/web/)                                 │
│  Vite + React 19 + TypeScript + Tailwind v4             │
│  Graveyard · Seance · Hauntings                         │
└─────────────────────────────────────────────────────────┘
```

---

## Dashboard — 3 Sections

| Section | What it does |
|---|---|
| 👻 **Graveyard** | All memories — glow when recently recalled, fade after 30 days of no use |
| 🕯️ **Seance** | Ask "why did we pick Postgres?" — get a cited answer from past memories |
| 🩸 **Hauntings** | Conflicting memories auto-flagged — resolve in one click (keep A / keep B / merge) |
| **Atmosphere** | Drifting spirit canvas, breathing auras, rune seals, and procedural Web Audio wind |

---

## MCP Tools

| Tool | What the agent calls it for |
|---|---|
| `remember(content, type, importance)` | Save a decision / bug fix / preference / spec |
| `recall(query, limit)` | Find relevant memories before fixing a bug or making a decision |
| `forget(id)` | Delete (exorcise) a memory |
| `list_hauntings()` | See all open memory conflicts for a human to resolve |

---

## How I Built This with Kiro

This is the core of the submission — every Kiro feature was used intentionally.

---

### 1. Spec-Driven Development (3 Specs)

Kiro's spec system was used to define requirements before writing a single line of code.  
Each spec follows the EARS format: requirements → design → tasks.

**`memory-core`** — the data layer
```
WHEN an agent calls remember() THEN store with embedding, project, author, timestamp
WHEN an agent calls recall()   THEN return top 5 ranked by similarity × recency × importance
WHEN a new memory contradicts  THEN create a "haunting" for human review
Memories not recalled for 30 days SHALL be marked "fading"
```

**`mcp-server`** — the agent interface
```
Tools: remember · recall · forget · list_hauntings
recall SHALL respond in < 800 ms for 10k memories
Works in Kiro via .kiro/settings/mcp.json and in any MCP client
```

**`dashboard`** — the human interface
```
Google sign-in; first login creates a project and API key
Graveyard: searchable, filterable list with glow/fade state
Seance: chat that answers from memory with citations
Hauntings: resolve conflicts (keep A, keep B, merge)
```

Specs live in `.kiro/specs/` — Kiro read them as context for every task it generated.

---

### 2. Steering Docs (5 Always-On Guides)

Steering docs kept Kiro consistent across every file it touched — no repeated instructions in chat.

| File | What it enforced |
|---|---|
| `product.md` | Core loop, spooky theme rules, success metric for demo |
| `tech.md` | Strict TypeScript, no `any`, free-tier only, Vitest for tests |
| `structure.md` | Folder layout, naming conventions, what never goes in `.gitignore` |
| `kiroween-rules.md` | Hackathon rules baked in — Kiro never generated code that would break them |
| `design.md` *(fileMatch: `**/*.tsx`)* | Dark theme colors, fonts, animation rules — only loaded for UI files |

The `design.md` fileMatch pattern was the biggest win: Kiro automatically applied the correct color palette and motion rules every time it touched a `.tsx` file, without being told.

---

### 3. Agent Hooks (5 Automated Behaviors)

Hooks made Kiro act autonomously on every save, every commit, every bug report.

**`recall-before-fix`** — fires on every prompt that mentions an error
```json
"when": { "type": "promptSubmit" },
"then": "If the request mentions an error or bug, first call haunt recall()
          with the error text and use any past fix you find.
          After fixing, call remember() with type 'bug'."
```
→ Kiro checked its own memory before touching any bug. It found past fixes automatically.

**`auto-remember-on-commit`** — fires when any spec file is edited
```json
"when": { "type": "fileEdited", "patterns": [".kiro/specs/**/*.md"] },
"then": "Extract every new decision or constraint and call haunt remember()
          for each with type 'decision'."
```
→ Every spec change was automatically saved as a memory. Kiro built its own knowledge base.

**`test-on-save`** — fires when any lib or server file is edited
```json
"when": { "type": "fileEdited", "patterns": ["apps/web/src/lib/**/*.ts", "apps/mcp-server/src/**/*.ts"] },
"then": "Create or update a Vitest test next to it, run tests, fix failures."
```
→ Tests stayed in sync automatically. No manual test runs needed.

**`readme-sync`** — fires when MCP tool files change
```json
"when": { "type": "fileEdited", "patterns": ["apps/mcp-server/src/tools/**/*.ts"] },
"then": "Update the MCP tools table in README.md to match current tool names and outputs."
```
→ Documentation never went stale.

**`writeup-log`** — fires when any spec task is completed
```json
"when": { "type": "fileEdited", "patterns": [".kiro/specs/**/tasks.md"] },
"then": "Append one bullet to docs/05-KIRO-WRITEUP.md under the right heading
          describing what Kiro did and the time it saved."
```
→ The judges' write-up was built automatically as the project was built.

---

### 4. MCP — Kiro Used Haunt While Building Haunt

This is the dogfood moment. Kiro was connected to Haunt's own MCP server during development.

`.kiro/settings/mcp.json`:
```json
{
  "mcpServers": {
    "haunt": {
      "command": "node",
      "args": ["apps/mcp-server/dist/index.js"],
      "autoApprove": ["recall", "list_hauntings"]
    }
  }
}
```

What this meant in practice:
- Kiro called `recall("CORS error")` before fixing a CORS bug → found the exact fix from an earlier session
- Kiro called `remember()` after every architectural decision → built a live memory of the project
- `list_hauntings()` surfaced a conflict: one memory said "use Postgres", another said "use MongoDB" → resolved in the dashboard in one click

The product proved itself by being used to build itself.

---

### 5. Vibe Coding

Kiro generated the entire hybrid recall SQL function — a ranked combination of pgvector cosine similarity, recency decay, and importance weight — from the spec requirement alone:

> *"recall SHALL return top 5 memories ranked by similarity × recency × importance"*

It also generated the full Tailwind v4 dark theme, the glowing/fading memory card animations, and the Hauntings conflict resolution UI — all from the design steering doc, with no manual CSS written.

---

## Project Structure

```
haunt/
├── apps/
│   ├── web/                        ← Dashboard (Vite + React 19 + Tailwind v4)
│   │   └── src/
│   │       ├── pages/              ← Graveyard.tsx · Seance.tsx · Hauntings.tsx
│   │       ├── components/         ← MemoryCard.tsx · ui.tsx
│   │       └── lib/                ← store · supabase · score · types · demo-data
│   └── mcp-server/                 ← MCP server (Node.js 20 + stdio)
│       └── src/
│           ├── index.ts            ← 4 MCP tools
│           └── embed.ts            ← Gemini text-embedding-004
├── supabase/
│   └── migrations/
│       └── 001_init.sql            ← Schema + RLS + hybrid recall SQL function
├── .kiro/
│   ├── specs/
│   │   ├── memory-core/            ← requirements · design · tasks
│   │   ├── mcp-server/             ← requirements · design · tasks
│   │   └── dashboard/              ← requirements · design · tasks
│   ├── steering/
│   │   ├── product.md              ← always on
│   │   ├── tech.md                 ← always on
│   │   ├── structure.md            ← always on
│   │   ├── kiroween-rules.md       ← always on
│   │   └── design.md               ← fileMatch: **/*.tsx only
│   ├── hooks/
│   │   ├── recall-before-fix.kiro.hook
│   │   ├── auto-remember-on-commit.kiro.hook
│   │   ├── test-on-save.kiro.hook
│   │   ├── readme-sync.kiro.hook
│   │   └── writeup-log.kiro.hook
│   └── settings/
│       └── mcp.json                ← connects Kiro to Haunt's own MCP server
├── .agents/skills/                 ← reusable agent skills
├── docs/                           ← judging strategy · build plan · pitch deck · write-up
├── .env.example                    ← root env template
└── LICENSE                         ← MIT
```

---

## Tech Stack — All Free Tiers

| Layer | Technology |
|---|---|
| Frontend | Vite + React 19 + TypeScript + Tailwind v4 |
| Auth | Supabase Auth (Google OAuth) |
| Database | Supabase Postgres + pgvector + full-text search |
| Embeddings | Gemini text-embedding-004 (free — falls back to full-text if not set) |
| MCP Server | Node.js 20 + `@modelcontextprotocol/sdk` (stdio) |
| Hosting | Vercel Hobby / Netlify free tier |
| Tests | Vitest |

---

## Full Setup (Real Data)

### Step 1 — Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. In the SQL editor, run `supabase/migrations/001_init.sql`
3. Enable Google OAuth: Authentication → Providers → Google

### Step 2 — Dashboard

```bash
cd apps/web
cp .env.example .env
# set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install && npm run dev
```

### Step 3 — MCP Server

```bash
cd apps/mcp-server
cp .env.example .env
# set SUPABASE_URL, SUPABASE_SERVICE_KEY, HAUNT_PROJECT_ID
# optionally set GEMINI_API_KEY for vector embeddings
npm install && npm run build
```

### Step 4 — Connect to Kiro

`.kiro/settings/mcp.json` is already configured. Just set the env vars and Kiro picks it up automatically.

### Step 5 — Tests

```bash
cd apps/web && npm test
```

---

## The Demo Moment

> Agent hits a bug → `recall-before-fix` hook fires → Kiro calls `recall("CORS error")` → finds the exact fix from 3 sessions ago → fixes it in seconds.  
> You never explained it again. Haunt remembered.

---

## Hackathon

- Event: [Kiroween 2026](https://kiro.dev) on Devpost
- Category: Frankenstein
- Hashtag: `#hookedonkiro`
- Built by: **Kasabu Nikhil Goud**

---

MIT License — see [LICENSE](LICENSE)
