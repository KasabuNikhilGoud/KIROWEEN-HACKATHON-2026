import type {
  AskResponse,
  IngestExportResponse,
  IngestItemResponse,
  SearchResult,
  Suggestion,
  SuggestionWithContext,
} from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// --- Ingest ---

export async function ingestExport(
  file: File,
  userId: string,
  conversationName?: string,
): Promise<IngestExportResponse> {
  const form = new FormData();
  form.append('file', file);
  form.append('user_id', userId);
  if (conversationName) form.append('conversation_name', conversationName);
  const res = await fetch(`${BASE_URL}/ingest/export`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json() as Promise<IngestExportResponse>;
}

export async function ingestItem(
  userId: string,
  content: string,
  type: string = 'text',
): Promise<IngestItemResponse> {
  return request<IngestItemResponse>('/ingest/item', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, content, type }),
  });
}

// --- Search ---

export async function search(
  query: string,
  userId: string,
  limit: number = 10,
): Promise<SearchResult[]> {
  const params = new URLSearchParams({ query, user_id: userId, limit: String(limit) });
  return request<SearchResult[]>(`/search?${params.toString()}`);
}

// --- Ask Recall ---

export async function ask(question: string, userId: string): Promise<AskResponse> {
  return request<AskResponse>('/ask', {
    method: 'POST',
    body: JSON.stringify({ question, user_id: userId }),
  });
}

// --- Suggestions ---

export async function getSuggestions(userId: string): Promise<SuggestionWithContext[]> {
  const params = new URLSearchParams({ user_id: userId });
  return request<SuggestionWithContext[]>(`/suggestions?${params.toString()}`);
}

export async function approveSuggestion(suggestionId: string): Promise<Suggestion> {
  return request<Suggestion>(`/suggestions/${suggestionId}/approve`, { method: 'POST' });
}

export async function rejectSuggestion(suggestionId: string): Promise<Suggestion> {
  return request<Suggestion>(`/suggestions/${suggestionId}/reject`, { method: 'POST' });
}

// --- Health ---

export async function healthCheck(): Promise<{ status: string; version: string }> {
  return request<{ status: string; version: string }>('/health');
}
