# Spec: Ingestion & AI Processing

## Requirements

- US-1: As a user, I want to upload a WhatsApp chat export (.txt) so the
  system can parse every message with sender, timestamp, and content.
  - Acceptance criteria:
    - [ ] Parses standard WhatsApp export format (`[dd/mm/yy, hh:mm:ss] Sender: message`)
    - [ ] Handles multiline messages, media placeholders (`<attached: ...>`), and system messages
    - [ ] Rejects malformed files with a clear error
- US-2: As a user, I want to save a single item (pasted text, link, image,
  or PDF) directly into Recall OS.
  - Acceptance criteria:
    - [ ] Text/link items stored with type and timestamp
    - [ ] Images/PDFs stored in Supabase Storage with metadata row
- US-3: As a user, I want AI to automatically extract structured info
  from each ingested item (people, links, tasks/deadlines, ideas,
  decisions) so nothing needs manual tagging.
  - Acceptance criteria:
    - [ ] Extraction runs async after ingest; failures don't lose raw data
    - [ ] Extracted entities persisted and linked to source item
    - [ ] Provider-agnostic: model calls go through the LLM adapter

## Design

- `services/api` endpoint `POST /ingest/export` (multipart .txt) and
  `POST /ingest/item` (text/link/file).
- WhatsApp parser module: pure function `parse_export(text) -> list[Message]`,
  unit-tested against fixture exports.
- Processing pipeline: raw → chunk → LLM extraction → entities +
  embeddings (pgvector) via background task/queue.
- Tables: `sources`, `messages`, `items`, `entities`, `item_entities`.

## Tasks

- [ ] Create DB schema + Supabase migrations (sources, messages, items, entities)
- [ ] Implement WhatsApp .txt parser + fixture tests
- [ ] Implement ingest endpoints (export + single item)
- [ ] Implement LLM adapter (provider config via env)
- [ ] Implement extraction job (entities, summaries, chunking)
- [ ] Generate + store embeddings for retrieved chunks
