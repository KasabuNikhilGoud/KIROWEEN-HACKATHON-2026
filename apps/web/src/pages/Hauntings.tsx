import type { Haunting, Memory } from "../lib/types";
import { playHaunting } from "../lib/audio";
import { Button, Card } from "../components/ui";

export function Hauntings({ hauntings, memories, onResolve }: { hauntings: Haunting[]; memories: Memory[]; onResolve: (h: Haunting, keep: string) => void }) {
  const byId = (id: string) => memories.find((m) => m.id === id);
  if (!hauntings.length) return <p className="text-zinc-400">No hauntings. Your memory is at peace. 🕯️</p>;
  return (
    <section className="space-y-4">
      {hauntings.map((h) => (
        <Card key={h.id} className="border-blood/40">
          <p className="mb-4 text-sm text-blood">⚠ {h.reason}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {[h.memory_a, h.memory_b].map((id) => (
              <div key={id} className="rounded-xl border border-mist p-4">
                <p className="mb-3 text-sm text-zinc-200">{byId(id)?.content ?? "(gone)"}</p>
                <Button variant="ghost" onClick={() => { playHaunting(); onResolve(h, id); }}>Keep this one</Button>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </section>
  );
}
