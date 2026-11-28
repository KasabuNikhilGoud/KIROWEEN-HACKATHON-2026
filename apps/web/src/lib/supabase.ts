import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null => app runs in Demo Mode with local sample data (judges can try it without setup). */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export async function signInWithGoogle() {
  if (!supabase) return;
  await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
}
