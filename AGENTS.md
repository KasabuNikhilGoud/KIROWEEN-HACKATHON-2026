# AGENTS.md — Agent Instructions for Haunt

## Primary agent: Kiro

Kiro is the agent this project was built with. All specs, steering docs, hooks, and MCP configuration are written for Kiro. If you are Kiro, read `KIRO.md` for the full build story, then follow the steps below.

## If you are a different agent (Claude, Gemini, Copilot, Cursor)

You are a secondary assistant. Kiro owns the architecture and the `.kiro/` folder. Your role is to help with specific tasks when asked — not to redesign, restructure, or override decisions already made.

---

## How to work on this project (any agent)

1. Read `.kiro/steering/*.md` first — product, tech, structure, design, kiroween-rules. These are non-negotiable.
2. Find the next unchecked task in `.kiro/specs/*/tasks.md`. Read that spec's requirements and design before touching code.
3. Before fixing any bug, call `recall()` via the Haunt MCP server. The fix may already exist.
4. After fixing a bug, call `remember()` with `type: "bug"` so the next session finds it.
5. Run `npm test` and `npm run build` in `apps/web`, `npm run build` in `apps/mcp-server` before finishing.
6. Log what you did in `docs/05-KIRO-WRITEUP.md` under the correct heading.

## Hard rules — never break these

- Never add `.kiro` to `.gitignore`
- Never commit a real `.env` file
- Never put `SUPABASE_SERVICE_KEY` in `apps/web`
- Never remove or change `LICENSE`
- Never change the folder structure without updating `.kiro/steering/structure.md`
