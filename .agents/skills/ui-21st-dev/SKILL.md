---
name: ui-21st-dev
description: Use when building or polishing dashboard UI.
---
# UI with shadcn + 21st.dev
- Tokens live in apps/web/src/index.css (@theme): void, crypt, mist, ecto, candle, blood; fonts Inter + Creepster (headlines only).
- To add a 21st.dev component: open https://21st.dev, pick one (e.g. animated card, glowing button, spotlight, command palette), copy its install line: `npx shadcn@latest add "https://21st.dev/r/<author>/<name>"`. Run `npx shadcn@latest init` once in apps/web first (choose src/components, Tailwind v4).
- Restyle it to our tokens; never add a second color palette.
- Accessibility: WCAG AA contrast, visible focus rings, aria-labels on icon buttons, honour prefers-reduced-motion.
- Good picks: Spotlight/aurora background for landing, glowing card for MemoryCard, command palette for Seance, toast for "Remembered".
