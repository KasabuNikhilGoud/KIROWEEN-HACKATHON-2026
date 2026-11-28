#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { embed } from "./embed.js";

const { SUPABASE_URL, SUPABASE_SERVICE_KEY, HAUNT_PROJECT_ID } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !HAUNT_PROJECT_ID) {
  console.error("Set SUPABASE_URL, SUPABASE_SERVICE_KEY and HAUNT_PROJECT_ID (see .env.example)");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const project_id = HAUNT_PROJECT_ID;
const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });

const server = new McpServer({ name: "haunt", version: "0.1.0" });

server.tool(
  "remember",
  "Save a memory (decision, bug fix, preference, spec, note) so future agent sessions can recall it.",
  { content: z.string().min(3), type: z.enum(["decision", "bug", "preference", "spec", "note"]), importance: z.number().int().min(1).max(5).default(3), agent: z.string().default("agent") },
  async ({ content, type, importance, agent }) => {
    const embedding = await embed(content);
    const { data, error } = await db.from("memories").insert({ project_id, content, type, importance, created_by: agent, embedding }).select("id").single();
    if (error) return text(`Error: ${error.message}`);
    if (embedding) await db.rpc("detect_hauntings", { new_id: data.id });
    return text(`Remembered as ${data.id}`);
  },
);

server.tool(
  "recall",
  "Find the most relevant past memories for a question or error message. Call this BEFORE fixing a bug or making a design decision.",
  { query: z.string().min(2), limit: z.number().int().min(1).max(20).default(5) },
  async ({ query, limit }) => {
    const embedding = await embed(query);
    const { data, error } = await db.rpc("match_memories", { p_project: project_id, p_query: query, p_embedding: embedding, p_limit: limit });
    if (error) return text(`Error: ${error.message}`);
    if (!data?.length) return text("No memories found.");
    return text((data as { id: string; type: string; content: string; score: number }[]).map((m) => `[${m.id}] (${m.type}, ${m.score.toFixed(2)}) ${m.content}`).join("\n"));
  },
);

server.tool("forget", "Delete (exorcise) a memory by id.", { id: z.string().uuid() }, async ({ id }) => {
  const { error } = await db.from("memories").delete().eq("id", id).eq("project_id", project_id);
  return text(error ? `Error: ${error.message}` : `Exorcised ${id}`);
});

server.tool("list_hauntings", "List open conflicts between memories that a human should resolve.", {}, async () => {
  const { data, error } = await db.from("hauntings").select("id, reason, memory_a, memory_b").eq("project_id", project_id).eq("status", "open");
  if (error) return text(`Error: ${error.message}`);
  return text(data?.length ? data.map((h) => `[${h.id}] ${h.reason} (${h.memory_a} vs ${h.memory_b})`).join("\n") : "No hauntings.");
});

await server.connect(new StdioServerTransport());
