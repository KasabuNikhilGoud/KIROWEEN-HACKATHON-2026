import type { Memory } from "./types";

const DAY = 86_400_000;
export const FADE_AFTER_DAYS = 30;

/** 1 when just recalled, decays to 0 at FADE_AFTER_DAYS. */
export function recencyWeight(m: Pick<Memory, "last_recalled_at" | "created_at">, now = Date.now()): number {
  const ref = new Date(m.last_recalled_at ?? m.created_at).getTime();
  const days = Math.max(0, (now - ref) / DAY);
  return Math.max(0, 1 - days / FADE_AFTER_DAYS);
}

export function isFading(m: Pick<Memory, "last_recalled_at" | "created_at">, now = Date.now()): boolean {
  return recencyWeight(m, now) === 0;
}

function tokens(s: string): Set<string> {
  return new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2));
}

/** Word-overlap similarity (Jaccard). The MCP server uses embeddings; this is the offline fallback. */
export function textSimilarity(a: string, b: string): number {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  A.forEach((t) => B.has(t) && inter++);
  return inter / (A.size + B.size - inter);
}

/** score = 0.6 similarity + 0.25 recency + 0.15 importance */
export function score(similarity: number, m: Memory, now = Date.now()): number {
  return 0.6 * similarity + 0.25 * recencyWeight(m, now) + 0.15 * (m.importance / 5);
}

export function recall(query: string, memories: Memory[], limit = 5, now = Date.now()) {
  return memories
    .map((m) => ({ memory: m, similarity: textSimilarity(query, m.content) }))
    .filter((r) => r.similarity > 0)
    .map((r) => ({ ...r, score: score(r.similarity, r.memory, now) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
