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

export interface IngestItemPayload {
  userId: string;
  itemType: string;
  content?: string;
  file?: File;
}

export async function ingestItem(payload: IngestItemPayload): Promise<IngestItemResponse> {
  const { userId, itemType, content, file } = payload;
  if (file) {
    const form = new FormData();
    form.append('file', file);
    form.append('user_id', userId);
    form.append('type', itemType);
    const res = await fetch(`${BASE_URL}/ingest/item`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
    return res.json() as Promise<IngestItemResponse>;
  }
  return request<IngestItemResponse>('/ingest/item', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, content: content ?? '', type: itemType }),
  });
}

// --- Search ---

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
}

export async function search(
  query: string,
  userId: string,
  limit: number = 10,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, user_id: userId, limit: String(limit) });
  return request<SearchResponse>(`/search?${params.toString()}`);
}

// --- Ask Recall ---

export async function ask(question: string, userId: string): Promise<AskResponse> {
  return request<AskResponse>('/ask', {
    method: 'POST',
    body: JSON.stringify({ question, user_id: userId }),
  });
}

// --- Suggestions ---

export interface SuggestionsResponse {
  suggestions: SuggestionWithContext[];
  total: number;
}

export async function getSuggestions(
  userId: string,
  status?: string,
): Promise<SuggestionsResponse> {
  const params = new URLSearchParams({ user_id: userId });
  if (status) params.append('status', status);
  return request<SuggestionsResponse>(`/suggestions?${params.toString()}`);
}

export async function approveSuggestion(
  suggestionId: string,
  userId: string,
): Promise<Suggestion> {
  return request<Suggestion>(
    `/suggestions/${suggestionId}/approve?user_id=${encodeURIComponent(userId)}`,
    { method: 'POST' },
  );
}

export async function rejectSuggestion(
  suggestionId: string,
  userId: string,
): Promise<Suggestion> {
  return request<Suggestion>(
    `/suggestions/${suggestionId}/reject?user_id=${encodeURIComponent(userId)}`,
    { method: 'POST' },
  );
}

// --- Health ---

export async function healthCheck(): Promise<{ status: string; version: string }> {
  return request<{ status: string; version: string }>('/health');
}
