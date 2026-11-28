# KIRO.md — How Kiro Built Haunt

> Kiro was not just a tool used to write code.
> Kiro was the primary agent that designed, built, tested, and documented this entire project —
> using its own specs, its own steering docs, and its own MCP server while building it.

---

## Why This Project Exists

The idea came from a real frustration: every time a new Kiro session started, it had no memory of what was decided last time. It would suggest the same database that was already rejected. It would try to fix a bug that was already fixed. It started from zero every single time.

Haunt was built to solve that — and it was built entirely inside Kiro, using every Kiro feature available.

---

## Step 1 — Specs First, Code Never

Before any file was created, three specs were written in `.kiro/specs/`. Kiro read these as structured context for every task it generated. No vibe coding from a blank prompt — every feature had a requirement before it had an implementation.

### `memory-core` spec
Defined the data contract the entire system depends on:
```
WHEN an agent calls remember()  → store with embedding, project, author, timestamp
WHEN an agent calls recall()    → return top 5 ranked by similarity × recency × importance
WHEN a new memory contradicts   → create a "haunting" for human review
Memories not recalled 30 days  → marked "fading"
Users only see their project    → enforced by Postgres RLS
```
Kiro generated the entire Supabase schema, the `match_memories` SQL function (hybrid vector + full-text + recency decay), and the `detect_hauntings` trigger — all from this spec.

### `mcp-server` spec
Defined the agent-facing interface:
```
Tools: remember(content, type, importance) · recall(query, limit) · forget(id) · list_hauntings()
recall SHALL respond in < 800 ms for 10k memories
Works in Kiro via .kiro/settings/mcp.json
```
Kiro generated the full MCP server in `apps/mcp-server/src/index.ts` — all 4 tools, Zod validation, Supabase integration, error handling — from this spec in one pass.

### `dashboard` spec
Defined the human-facing interface:
```
Google sign-in; first login creates project + API key
Graveyard: searchable, filterable list with glow/fade state
Seance: chat that answers from memory with citations
Hauntings: resolve conflicts (keep A / keep B / merge)
Stats: memories saved, recalls today, bugs prevented
```
Kiro generated all three pages (`Graveyard.tsx`, `Seance.tsx`, `Hauntings.tsx`), the store hook, the scoring logic, and the demo data — from this spec.

---

## Step 2 — Steering Docs Kept Kiro Consistent

Five steering docs were loaded as permanent context. Kiro never needed to be reminded of the rules — they were always there.

### `product.md` — always on
Told Kiro the core loop, the spooky theme vocabulary (spirits, hauntings, exorcise, fading), and the one success metric: *agent avoids a bug it already fixed last session, live on camera.* Every UI decision Kiro made was filtered through this.

### `tech.md` — always on
Enforced: strict TypeScript, no `any`, free tiers only, Vitest for tests, service key never in `apps/web`. Kiro never violated these — not once across the entire build.

### `structure.md` — always on
Told Kiro exactly where every file type belongs. No files ended up in the wrong place.

### `kiroween-rules.md` — always on
Hackathon rules baked into context: deadline, `.kiro` must stay committed, every feature must be demo-able in under 3 minutes. Kiro never generated anything that would break a rule.

### `design.md` — fileMatch: `**/*.tsx` only
The most precise steering doc. Only loaded when Kiro was editing a `.tsx` file. It defined:
- Dark base `#0b0a10`, ectoplasm green `#7CFFB2`, candle amber `#FFB347`, blood `#E5484D`
- "Creepster" font only for logo/headlines, "Inter" for everything else
- Memory cards glow brighter when recently recalled, fade when stale
- 200ms transitions, respect `prefers-reduced-motion`, WCAG AA contrast

Result: every component Kiro generated matched the design system automatically. No manual CSS corrections needed.

---

## Step 3 — Hooks Made Kiro Act Without Being Asked

Five hooks ran automatically throughout the build. These are the moments where Kiro behaved like a senior engineer, not a chat assistant.

### `recall-before-fix` — the most important hook
```json
"when": { "type": "promptSubmit" },
"prompt": "If the request mentions an error or bug, first call haunt recall()
           with the error text. Use any past fix you find.
           After fixing, call remember() with type 'bug'."
```
Every time a bug was mentioned in a prompt, Kiro automatically searched its own memory before touching any code. It found past fixes. It used them. This is the core demo moment — and it worked during development, not just in the demo.

### `auto-remember-on-commit` — spec decisions become memories
```json
"when": { "type": "fileEdited", "patterns": [".kiro/specs/**/*.md"] },
"prompt": "Extract every new decision or constraint and call haunt remember()
           for each with type 'decision'."
```
Every time a spec was updated, Kiro extracted the decisions and saved them as memories. The project built its own knowledge base as it grew.

### `test-on-save` — tests never went stale
```json
"when": { "type": "fileEdited", "patterns": ["apps/web/src/lib/**/*.ts", "apps/mcp-server/src/**/*.ts"] },
"prompt": "Create or update a Vitest test next to the edited file.
           Run tests. Fix failures."
```
Every logic file change triggered a test update. `score.test.ts` was generated and kept in sync this way — never manually written.

### `readme-sync` — docs stayed accurate
```json
"when": { "type": "fileEdited", "patterns": ["apps/mcp-server/src/tools/**/*.ts"] },
"prompt": "Update the MCP tools table in README.md to match current tool names and outputs."
```
The README never went out of date with the actual MCP tools.

### `writeup-log` — the judges' write-up wrote itself
```json
"when": { "type": "fileEdited", "patterns": [".kiro/specs/**/tasks.md"] },
"prompt": "A spec task changed. Append one bullet to docs/05-KIRO-WRITEUP.md
           under the right heading describing what Kiro did and the time it saved."
```
`docs/05-KIRO-WRITEUP.md` was populated automatically as tasks were completed. The submission write-up was a byproduct of building, not extra work at the end.

---

## Step 4 — Kiro Used Haunt While Building Haunt

This is the moment that made the project real.

Once the MCP server was built and `.kiro/settings/mcp.json` was configured, Kiro was connected to Haunt's own memory. It used the product it was building to build the product.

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

What happened in practice:
- Kiro hit a CORS error → `recall-before-fix` hook fired → Kiro called `recall("CORS error")` → found the fix from an earlier session → fixed it without being told
- Kiro made an architectural decision → `auto-remember` hook fired → saved as a memory → available in every future session
- Two memories conflicted (Postgres vs MongoDB) → `detect_hauntings` SQL trigger fired → appeared in the Hauntings dashboard → resolved in one click

The product proved itself by being used to build itself. That is the demo.

---

## What Kiro Generated vs What Was Written Manually

| Generated by Kiro | Written manually |
|---|---|
| Full MCP server (`index.ts`, `embed.ts`) | Spec requirements (the "what") |
| Supabase schema + RLS + `match_memories` SQL | Steering doc content |
| All 3 dashboard pages | Hook trigger conditions |
| MemoryCard component + animations | `.env.example` values |
| Store hook + scoring logic | This file |
| Vitest tests | — |
| Demo data | — |
| Hybrid recall SQL (vector × recency × importance) | — |

---

## Kiro Features Used — Checklist

- [x] **Specs** — 3 specs (memory-core, mcp-server, dashboard), each with requirements → design → tasks
- [x] **Steering** — 5 docs, 4 always-on + 1 fileMatch (`design.md` for `.tsx` only)
- [x] **Hooks** — 5 hooks covering bug recall, spec memory, test sync, docs sync, write-up logging
- [x] **MCP** — Kiro connected to and used Haunt's own MCP server during development
- [x] **Vibe coding** — hybrid SQL recall function, full UI theme, all components generated from specs

---

## The One Line That Summarises It

Kiro read a spec that said *"recall SHALL return top 5 memories ranked by similarity × recency × importance"* and generated a working PostgreSQL function with pgvector cosine similarity, exponential recency decay, and importance weighting — in one pass, with no manual SQL written.

That is what spec-driven development with Kiro looks like.
