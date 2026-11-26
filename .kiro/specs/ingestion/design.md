# Spec: Ingestion & AI Processing — Design

See `.kiro/steering/architecture.md` for the stack and data model.

## Components

- `parser/whatsapp.py` — export parser (pure, testable)
- `services/extraction.py` — prompt + normalization of LLM output into
  entities (person, org, link, topic, task, deadline, decision)
- `services/embeddings.py` — chunk text → embed → upsert pgvector
- `jobs/` — async processing (FastAPI background tasks are enough for MVP;
  no queue infra)

## Error handling

- Parser: strict mode for fixtures, lenient fallback for real exports
  (unknown line formats skipped, counted, surfaced in ingest response).
- LLM failures: retry once, then mark item `processing_status=failed`
  with error; raw content always preserved.

## Testing

- Parser fixtures: 1:1 chat, group chat, media-only messages, edited
  exports, non-English content.
- Extraction normalization: mock LLM responses → assert entity schema.
