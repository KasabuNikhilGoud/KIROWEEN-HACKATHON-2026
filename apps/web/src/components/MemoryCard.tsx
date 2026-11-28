import clsx from "clsx";
import { Trash2 } from "lucide-react";
import { playSpiritHover } from "../lib/audio";
import { isFading, recencyWeight } from "../lib/score";
import type { Memory } from "../lib/types";
import { Badge, Button } from "./ui";

const tone = { decision: "ecto", bug: "blood", preference: "candle", spec: "ecto", note: "mist" } as const;
const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ"] as const;

function recencyTag(fading: boolean, glow: number): string {
  if (fading) return "Fading into mist";
  return glow >= 0.6 ? "Recently awakened" : "Resting in crypt";
}

export function MemoryCard({ m, onExorcise }: { m: Memory; onExorcise: (id: string) => void }) {
  const glow = recencyWeight(m);
  const fading = isFading(m);
  const active = !fading && glow >= 0.6;
  const seals = RUNES.slice(0, Math.max(0, Math.min(RUNES.length, m.importance)));
  const tag = recencyTag(fading, glow);

  return (
    <article
      onPointerEnter={() => playSpiritHover()}
      className={clsx(
        "spirit relative rounded-2xl border bg-crypt p-5 transition-colors",
        fading
          ? "border-dashed border-zinc-700/60 opacity-50"
          : active
            ? "aura-breath border-ecto/30 ring-1 ring-ecto/40 shadow-[0_0_24px_rgba(124,255,178,0.2)]"
            : "border-ecto/20",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <Badge tone={tone[m.type]}>{m.type}</Badge>
        <span className="flex items-center gap-1.5 text-xs text-zinc-500">
          <span
            aria-hidden="true"
            className={clsx(
              "h-1.5 w-1.5 rounded-full",
              fading ? "bg-zinc-600" : active ? "bg-ecto shadow-[0_0_6px_rgba(124,255,178,0.8)]" : "bg-candle/60",
            )}
          />
          {tag}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-zinc-200">{m.content}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span role="img" aria-label={`Importance ${m.importance} of ${RUNES.length}`} className="flex items-center gap-1">
            {seals.map((rune, index) => (
              <span
                key={`${rune}-${index}`}
                aria-hidden="true"
                className="text-sm text-candle drop-shadow-[0_0_6px_rgba(255,179,71,0.6)]"
              >
                {rune}
              </span>
            ))}
          </span>
          <span className="text-[11px] text-zinc-600">by {m.created_by}</span>
        </div>
        <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => onExorcise(m.id)} aria-label="Exorcise memory">
          <Trash2 size={14} /> Exorcise
        </Button>
      </div>
    </article>
  );
}
