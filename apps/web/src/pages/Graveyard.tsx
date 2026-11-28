import { useMemo, useState } from "react";
import { MemoryCard } from "../components/MemoryCard";
import type { Memory, MemoryType } from "../lib/types";

const TYPES: (MemoryType | "all")[] = ["all", "decision", "bug", "preference", "spec", "note"];

export function Graveyard({ memories, onExorcise }: { memories: Memory[]; onExorcise: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("all");
  const shown = useMemo(
    () => memories.filter((m) => (type === "all" || m.type === type) && m.content.toLowerCase().includes(q.toLowerCase())),
    [memories, q, type],
  );
  return (
    <section>
      <div className="mb-6 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the graveyard…" aria-label="Search memories"
          className="min-w-64 flex-1 rounded-lg border border-mist bg-crypt px-4 py-2 text-sm outline-none focus:border-ecto" />
        <div className="flex flex-wrap gap-1">
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)}
              className={`rounded-lg px-3 py-2 text-xs capitalize ${type === t ? "bg-ecto text-void" : "text-zinc-400 hover:bg-mist"}`}>{t}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? <p className="text-zinc-500">No spirits here yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((m) => <MemoryCard key={m.id} m={m} onExorcise={onExorcise} />)}
        </div>
      )}
    </section>
  );
}
