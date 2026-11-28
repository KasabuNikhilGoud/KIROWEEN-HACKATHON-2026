import type { Haunting, Memory } from "./types";
const d = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
export const DEMO_MEMORIES: Memory[] = [
  { id: "m1", project_id: "demo", type: "decision", content: "We chose Postgres with pgvector because it gives SQL and vector search in one free database.", importance: 5, created_by: "kiro", created_at: d(6), last_recalled_at: d(0) },
  { id: "m2", project_id: "demo", type: "bug", content: "CORS error on /api/mcp fixed by adding the dashboard origin to ALLOWED_ORIGINS.", importance: 4, created_by: "kiro", created_at: d(2), last_recalled_at: d(1) },
  { id: "m3", project_id: "demo", type: "preference", content: "Always use strict TypeScript, never any. Tests live next to the file with Vitest.", importance: 3, created_by: "you", created_at: d(10), last_recalled_at: d(3) },
  { id: "m4", project_id: "demo", type: "spec", content: "Recall must answer in under 800 ms for 10k memories.", importance: 4, created_by: "kiro", created_at: d(5), last_recalled_at: null },
  { id: "m5", project_id: "demo", type: "decision", content: "Use MongoDB as the main database for memories.", importance: 2, created_by: "cursor", created_at: d(1), last_recalled_at: null },
  { id: "m6", project_id: "demo", type: "note", content: "Old landing page copy draft, light theme with blue buttons.", importance: 1, created_by: "you", created_at: d(45), last_recalled_at: null },
];
export const DEMO_HAUNTINGS: Haunting[] = [
  { id: "h1", memory_a: "m1", memory_b: "m5", reason: "Both choose a different main database (Postgres vs MongoDB).", status: "open" },
];
