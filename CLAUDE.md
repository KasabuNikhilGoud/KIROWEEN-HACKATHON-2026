# AGENTS.md — instructions for any AI agent (Kiro, Claude Code, Cursor, Gemini CLI, Codex, Copilot)
Goal: win Kiroween 2026 (Frankenstein) with **Haunt**, the memory OS for AI coding agents.
1. Read `.kiro/steering/*.md` first (product, tech, structure, design, kiroween-rules).
2. Pick the next unchecked task in `.kiro/specs/*/tasks.md`; read that spec's requirements + design; implement; tick the box.
3. Before any task, read the matching skill in `.agents/skills/` (rules, judging, kiro-features, ui-21st-dev, demo-video, free-stack-setup, submission).
4. Never: gitignore `.kiro`, commit `.env`, put the Supabase service key in `apps/web`, remove LICENSE.
5. Run `npm test` and `npm run build` in apps/web, `npm run build` in apps/mcp-server before you finish.
6. Log notable AI-assisted work in `docs/05-KIRO-WRITEUP.md`.
