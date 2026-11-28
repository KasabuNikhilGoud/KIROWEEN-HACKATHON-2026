/** Gemini text-embedding-004 (free tier). Returns null when no key so the server still works with full-text search. */
export async function embed(text: string): Promise<number[] | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: { parts: [{ text }] } }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { embedding?: { values: number[] } };
  return json.embedding?.values ?? null;
}
