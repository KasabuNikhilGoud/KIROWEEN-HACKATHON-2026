export type MemoryType = "decision" | "bug" | "preference" | "spec" | "note";
export interface Memory {
  id: string;
  project_id: string;
  type: MemoryType;
  content: string;
  importance: number; // 1-5
  last_recalled_at: string | null;
  created_at: string;
  created_by: string; // agent or user name
}
export interface Haunting {
  id: string;
  memory_a: string;
  memory_b: string;
  reason: string;
  status: "open" | "resolved";
}
