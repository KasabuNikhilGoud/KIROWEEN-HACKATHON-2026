import { useState } from "react";
import { Sparkles } from "lucide-react";
import { recall } from "../lib/score";
import { playSummon } from "../lib/audio";
import type { Memory } from "../lib/types";
import { Button, Card } from "../components/ui";

export function Seance({ memories }: { memories: Memory[] }) {
  const [q, setQ] = useState("why did we pick postgres?");
  const [asked, setAsked] = useState<string | null>(null);
  const results = asked ? recall(asked, memories, 3) : [];
  return (
    <section className="mx-auto max-w-2xl">
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); playSummon(); setAsked(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ask your memory"
          className="flex-1 rounded-lg border border-mist bg-crypt px-4 py-2 text-sm outline-none focus:border-ecto" />
        <Button type="submit"><Sparkles size={16} /> Summon</Button>
      </form>
      {asked && (
        <Card className="mt-6">
          {results.length === 0 ? <p className="text-zinc-400">The spirits are silent. Nothing matches.</p> : (
            <>
              <p className="mb-4 text-zinc-100">{results[0].memory.content}</p>
              <p className="mb-2 text-xs uppercase tracking-wide text-zinc-500">Citations</p>
              <ul className="space-y-2">
                {results.map((r) => (
                  <li key={r.memory.id} className="text-sm text-zinc-300">
                    <span className="text-ecto">[{r.memory.id}]</span> {r.memory.content}
                    <span className="ml-2 text-xs text-zinc-500">score {r.score.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}
    </section>
  );
}
