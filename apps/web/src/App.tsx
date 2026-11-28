import { useEffect, useState } from "react";
import clsx from "clsx";
import { Ghost, LogIn, LogOut, Volume2, VolumeX, Wind } from "lucide-react";
import { SpiritCanvas } from "./components/SpiritCanvas";
import { Button } from "./components/ui";
import { isAmbienceOn, isMuted, playExorcise, playHaunting, toggleAmbience, toggleMute } from "./lib/audio";
import { isFading } from "./lib/score";
import { supabase, signInWithGoogle } from "./lib/supabase";
import { useHaunt } from "./lib/store";
import type { Haunting } from "./lib/types";
import { Graveyard } from "./pages/Graveyard";
import { Hauntings } from "./pages/Hauntings";
import { Seance } from "./pages/Seance";

type Tab = "graveyard" | "seance" | "hauntings";

const statTone = {
  ecto: "text-ecto drop-shadow-[0_0_12px_rgba(124,255,178,0.45)]",
  candle: "text-candle drop-shadow-[0_0_12px_rgba(255,179,71,0.45)]",
  blood: "text-blood drop-shadow-[0_0_12px_rgba(229,72,77,0.45)]",
} as const;

export default function App() {
  const [email, setEmail] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("graveyard");
  const [muted, setMuted] = useState(isMuted);
  const [ambience, setAmbience] = useState(isAmbienceOn);
  const { memories, hauntings, exorcise, resolve, live } = useHaunt(Boolean(email));

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  function handleMute() {
    const next = toggleMute();
    setMuted(next);
    if (next) setAmbience(false);
  }

  function handleAmbience() {
    if (muted) {
      toggleMute();
      setMuted(false);
    }
    setAmbience(toggleAmbience());
  }

  function handleExorcise(id: string) {
    playExorcise();
    void exorcise(id);
  }

  function handleResolve(haunting: Haunting, keep: string) {
    playHaunting();
    void resolve(haunting, keep);
  }

  const stats = [
    { label: "Spirits remembered", value: memories.length, tone: "ecto" },
    { label: "Glowing", value: memories.filter((m) => !isFading(m)).length, tone: "candle" },
    { label: "Open hauntings", value: hauntings.length, tone: "blood" },
  ] as const;

  return (
    <div className="fog min-h-screen">
      <SpiritCanvas />
      <div className="relative z-10">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <Ghost className="text-ecto" />
            <span className="font-spook text-3xl tracking-wide text-ecto">Haunt</span>
            {!live && <span className="ml-2 rounded-full bg-candle/15 px-2 py-0.5 text-xs text-candle">Demo mode</span>}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={handleAmbience}
              aria-label={ambience ? "Stop ambient wind" : "Play ambient wind"}
              aria-pressed={ambience}
              title={ambience ? "Stop graveyard wind" : "Play graveyard wind"}
            >
              <Wind size={16} className={ambience ? "ambience-active text-ecto" : "text-zinc-500"} />
            </Button>
            <Button
              variant="ghost"
              onClick={handleMute}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              aria-pressed={muted}
              title={muted ? "Unmute sound" : "Mute sound"}
            >
              {muted ? <VolumeX size={16} className="text-zinc-500" /> : <Volume2 size={16} className="text-ecto" />}
            </Button>
            {supabase && (email ? (
              <Button variant="ghost" onClick={() => supabase!.auth.signOut()}><LogOut size={16} /> {email}</Button>
            ) : (
              <Button onClick={signInWithGoogle}><LogIn size={16} /> Sign in with Google</Button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 pb-20">
          <section className="py-10">
            <h1 className="font-spook text-5xl text-zinc-100 md:text-6xl">Your AI forgets everything.</h1>
            <p className="mt-2 font-spook text-4xl text-ecto md:text-5xl">Haunt remembers.</p>
            <p className="mt-4 max-w-2xl text-zinc-400">Shared memory for AI coding agents. Kiro, Cursor and Claude save decisions and fixes over MCP, and recall them in the next session.</p>
          </section>

          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <div
                key={s.label}
                className="relative overflow-hidden rounded-2xl border border-mist/70 bg-crypt/60 px-5 py-4 backdrop-blur-md"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-ecto/10 via-transparent to-candle/10"
                />
                <p className={clsx("relative font-spook text-4xl leading-none", statTone[s.tone])}>{s.value}</p>
                <p className="relative mt-2 text-[11px] uppercase tracking-[0.2em] text-zinc-500">{s.label}</p>
              </div>
            ))}
          </div>

          <nav className="mb-6 flex gap-2 border-b border-mist" aria-label="Sections">
            {(["graveyard", "seance", "hauntings"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`-mb-px border-b-2 px-4 py-2 text-sm capitalize ${tab === t ? "border-ecto text-ecto" : "border-transparent text-zinc-400 hover:text-zinc-200"}`}>
                {t}{t === "hauntings" && hauntings.length > 0 && <span className="ml-1 text-blood">●</span>}
              </button>
            ))}
          </nav>

          {tab === "graveyard" && <Graveyard memories={memories} onExorcise={handleExorcise} />}
          {tab === "seance" && <Seance memories={memories} />}
          {tab === "hauntings" && <Hauntings hauntings={hauntings} memories={memories} onResolve={handleResolve} />}
        </main>
        <footer className="pb-8 text-center text-xs text-zinc-600">Built with Kiro · #hookedonkiro · MIT</footer>
      </div>
    </div>
  );
}
