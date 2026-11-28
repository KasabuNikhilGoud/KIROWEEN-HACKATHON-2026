import clsx from "clsx";
import { Trash2 } from "lucide-react";
import { isFading, recencyWeight } from "../lib/score";
import { playExorcise, playSpiritHover } from "../lib/audio";
import type { Memory } from "../lib/types";
import { Badge, Button } from "./ui";

const tone = { decision: "ecto", bug: "blood", preference: "candle", spec: "ecto", note: "mist" } as const;

export function MemoryCard({ m, onExorcise }: { m: Memory; onExorcise: (id: string) => void }) {
  const glow = recencyWeight(m);
  const fading = isFading(m);
  return (
    <article
      className={clsx("spirit rounded-2xl border bg-crypt p-5 transition", fading ? "border-mist opacity-45" : "border-ecto/30")}
      style={{ boxShadow: `0 0 ${Math.round(glow * 32)}px rgba(124,255,178,${(glow * 0.35).toFixed(2)})` }}
      onMouseEnter={playSpiritHover}
    >
      <div className="mb-3 flex items-center justify-between">
        <Badge tone={tone[m.type]}>{m.type}</Badge>
        <span className="text-xs text-zinc-500">{fading ? "fading…" : `by ${m.created_by}`}</span>
      </div>
      <p className="text-sm leading-relaxed text-zinc-200">{m.content}</p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-candle">{"★".repeat(m.importance)}</span>
        <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => { playExorcise(); onExorcise(m.id); }} aria-label="Exorcise memory">
          <Trash2 size={14} /> Exorcise
        </Button>
      </div>
    </article>
  );
}
