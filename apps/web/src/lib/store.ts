import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { DEMO_HAUNTINGS, DEMO_MEMORIES } from "./demo-data";
import type { Haunting, Memory } from "./types";

/** Loads memories from Supabase when configured and signed in, otherwise demo data. */
export function useHaunt(signedIn: boolean) {
  const [memories, setMemories] = useState<Memory[]>(DEMO_MEMORIES);
  const [hauntings, setHauntings] = useState<Haunting[]>(DEMO_HAUNTINGS);
  const live = Boolean(supabase && signedIn);

  const load = useCallback(async () => {
    if (!supabase || !signedIn) return;
    const [m, h] = await Promise.all([
      supabase.from("memories").select("*").order("created_at", { ascending: false }),
      supabase.from("hauntings").select("*").eq("status", "open"),
    ]);
    if (m.data) setMemories(m.data as Memory[]);
    if (h.data) setHauntings(h.data as Haunting[]);
  }, [signedIn]);

  useEffect(() => { void load(); }, [load]);

  const exorcise = async (id: string) => {
    setMemories((ms) => ms.filter((m) => m.id !== id));
    if (live) await supabase!.from("memories").delete().eq("id", id);
  };

  const resolve = async (h: Haunting, keep: string) => {
    const drop = keep === h.memory_a ? h.memory_b : h.memory_a;
    setHauntings((hs) => hs.filter((x) => x.id !== h.id));
    await exorcise(drop);
    if (live) await supabase!.from("hauntings").update({ status: "resolved" }).eq("id", h.id);
  };

  return { memories, hauntings, exorcise, resolve, live };
}
