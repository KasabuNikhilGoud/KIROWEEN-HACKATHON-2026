---
name: kiro-features
description: Use when adding specs, hooks, steering or MCP config in .kiro, or when another agent must mimic Kiro's workflow.
---
# Kiro features and file formats
- **Specs** `.kiro/specs/<feature>/requirements.md` (EARS: WHEN … THEN the system SHALL …), `design.md`, `tasks.md` (checkbox list). Work task by task; tick boxes.
- **Steering** `.kiro/steering/*.md` with front matter `inclusion: always | fileMatch (fileMatchPattern) | manual`.
- **Hooks** `.kiro/hooks/*.kiro.hook` JSON: `{enabled,name,description,version,when:{type:"fileEdited"|"fileCreated"|"fileDeleted"|"promptSubmit"|"agentStop"|"userTriggered",patterns?},then:{type:"askAgent",prompt}}`. Verify they appear in Kiro's Agent Hooks panel (format may change — regenerate from the panel if not).
- **MCP** `.kiro/settings/mcp.json` → `mcpServers.<name>.{command,args,env,disabled,autoApprove}`.
- **Vibe coding** — chat; save good prompts in docs/05-KIRO-WRITEUP.md.
Other agents (Claude Code, Cursor, Gemini CLI, Codex): read the same specs & steering, tick the same tasks.md, so the .kiro history stays the single source of truth. Do the final build in Kiro so the write-up is honest.
