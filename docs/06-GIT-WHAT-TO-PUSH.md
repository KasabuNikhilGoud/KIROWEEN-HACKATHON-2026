# What goes to GitHub
**Push:** .kiro/ (required) · apps/web (src, index.html, package.json, lock file, configs) · apps/mcp-server (src, package.json, tsconfig) · supabase/migrations · .agents/skills · AGENTS.md/CLAUDE.md/GEMINI.md/.cursor · docs/ · README.md · LICENSE · .gitignore · .env.example files.
**Never push:** node_modules/, dist/, .env (real keys), .vercel/, logs, raw videos (*.mp4) — all listed in .gitignore.
Before pushing: `git check-ignore .kiro` (must print nothing) and `git ls-files | grep -E "\.env$"` (must print nothing).
First push:
```
git init && git add . && git commit -m "Haunt: initial Kiroween build"
git branch -M main && git remote add origin https://github.com/<you>/haunt.git && git push -u origin main
```
