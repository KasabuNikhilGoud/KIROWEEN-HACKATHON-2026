---
inclusion: always
---
# Repo structure
- apps/web/src/lib — types, scoring (score.ts + test), Supabase client, store hook, demo data
- apps/web/src/components — UI primitives (ui.tsx) and MemoryCard
- apps/web/src/pages — Graveyard, Seance, Hauntings
- apps/mcp-server/src — MCP tools: remember, recall, forget, list_hauntings
- supabase/migrations — schema, RLS, match_memories, detect_hauntings
- .agents/skills — how-to skills for any AI agent; docs — hackathon docs
- .kiro — specs, hooks, steering, settings (must stay committed)
