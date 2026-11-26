export interface Source {
  id: string;
  user_id: string;
  type: 'whatsapp_export' | 'text' | 'link' | 'pdf' | 'image';
  origin?: string;
  file_path?: string;
  raw_content?: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface Message {
  id: string;
  source_id: string;
  conversation_name?: string;
  sender?: string;
  timestamp?: string;
  content: string;
  is_media: boolean;
  media_type?: string;
  created_at: string;
}

export interface Item {
  id: string;
  source_id: string;
  item_type: string;
  content: string;
  sender?: string;
  item_timestamp?: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface Entity {
  id: string;
  source_id?: string;
  item_id?: string;
  entity_type: 'person' | 'org' | 'link' | 'topic' | 'task' | 'deadline' | 'decision';
  value: string;
  confidence?: number;
  created_at: string;
}

export interface Suggestion {
  id: string;
  item_id: string;
  suggestion_type: 'reminder' | 'tag' | 'follow-up';
  payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface SuggestionWithContext extends Suggestion {
  item_content: string;
  item_sender?: string;
  item_timestamp?: string;
  source_id: string;
}

export interface SearchResult {
  item_id: string;
  content: string;
  sender?: string;
  item_timestamp?: string;
  source_id: string;
  source_type: string;
  semantic_score: number;
  keyword_score: number;
  hybrid_score: number;
}

export interface Citation {
  item_id: string;
  content: string;
  sender?: string;
  item_timestamp?: string;
  source_id: string;
}

export interface AskResponse {
  answer: string;
  citations: Citation[];
  chunks_used: number;
}

export interface IngestExportResponse {
  source_id: string;
  message_count: number;
  skipped_count: number;
}

export interface IngestItemResponse {
  item_id: string;
}
