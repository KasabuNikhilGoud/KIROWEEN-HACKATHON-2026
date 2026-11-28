import { describe, expect, it } from "vitest";
import { recencyWeight, isFading, recall, textSimilarity } from "./score";
import type { Memory } from "./types";

const now = new Date("2026-12-01T00:00:00Z").getTime();
const mk = (id: string, content: string, daysAgo: number, importance = 3): Memory => ({
  id, project_id: "p", type: "note", content, importance, created_by: "kiro",
  created_at: new Date(now - daysAgo * 86_400_000).toISOString(), last_recalled_at: null,
});

describe("memory scoring", () => {
  it("fresh memory has full recency", () => expect(recencyWeight(mk("a", "x", 0), now)).toBe(1));
  it("memory fades after 30 days", () => {
    expect(isFading(mk("a", "x", 31), now)).toBe(true);
    expect(isFading(mk("a", "x", 10), now)).toBe(false);
  });
  it("unrelated text has zero similarity", () => expect(textSimilarity("postgres database", "button color")).toBe(0));
  it("recall ranks the relevant memory first", () => {
    const res = recall("why postgres database", [mk("1", "UI uses dark theme", 1), mk("2", "We chose Postgres database for pgvector", 1)], 5, now);
    expect(res[0].memory.id).toBe("2");
  });
  it("recent memory beats an equally similar stale one", () => {
    const res = recall("cors error fix", [mk("old", "cors error fix: add origin", 40), mk("new", "cors error fix: add origin", 1)], 5, now);
    expect(res[0].memory.id).toBe("new");
  });
});
