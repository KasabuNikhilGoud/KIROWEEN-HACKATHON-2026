import { useEffect, useState } from "react";
import { Ghost, LogIn, LogOut, Volume2, VolumeX, Wind } from "lucide-react";
import { isMuted, isAmbienceOn, toggleMute, toggleAmbience } from "./lib/audio";
import { supabase, signInWithGoogle } from "./lib/supabase";
import { useHaunt } from "./lib/store";
import { isFading } from "./lib/score";
import { Graveyard } from "./pages/Graveyard";
import { Seance } from "./pages/Seance";
import { Hauntings } from "./pages/Hauntings";
import { Button, Card } from "./components/ui";

type Tab = "graveyard" | "seance" | "hauntings";

export default function App() {
  const [email, setEmail] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("graveyard");
  const [muted, setMuted] = useState(isMuted);
  const [ambience, setAmbience] = useState(false);

  function handleToggleMute() {
    const next = toggleMute();
    setMuted(next);
    if (next) setAmbience(false);
  }

  function handleToggleAmbience() {
    const next = toggleAmbience();
    setAmbience(next);
    if (next && muted) { toggleMute(); setMuted(false); }
  }
  const { memories, hauntings, exorcise, resolve, live } = useHaunt(Boolean(email));
  void isAmbienceOn; // referenced via state

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const stats = [
    { label: "Spirits remembered", value: memories.length },
    { label: "Glowing (active)", value: memories.filter((m) => !isFading(m)).length },
    { label: "Open hauntings", value: hauntings.length },
  ];

  return (
    <div className="fog min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <Ghost className="text-ecto" />
          <span className="font-spook text-3xl tracking-wide text-ecto">Haunt</span>
          {!live && <span className="ml-2 rounded-full bg-candle/15 px-2 py-0.5 text-xs text-candle">Demo mode</span>}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={handleToggleAmbience} aria-label="Toggle ambient sound" title={ambience ? "Stop graveyard wind" : "Play graveyard wind"}>
            <Wind size={16} className={ambience ? "text-ecto" : "text-zinc-500"} />
          </Button>
          <Button variant="ghost" onClick={handleToggleMute} aria-label="Toggle sound">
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
            <Card key={s.label}><p className="text-3xl font-semibold text-zinc-100">{s.value}</p><p className="text-sm text-zinc-500">{s.label}</p></Card>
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

        {tab === "graveyard" && <Graveyard memories={memories} onExorcise={exorcise} />}
        {tab === "seance" && <Seance memories={memories} />}
        {tab === "hauntings" && <Hauntings hauntings={hauntings} memories={memories} onResolve={resolve} />}
      </main>
      <footer className="pb-8 text-center text-xs text-zinc-600">Built with Kiro · #hookedonkiro · MIT</footer>
    </div>
  );
}
