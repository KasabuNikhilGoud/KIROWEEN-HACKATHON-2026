# Spec: Universal Search & Ask Recall — Design

## Retrieval

- Embedding model: same provider as LLM adapter or dedicated embedding
  endpoint; store vectors in `items.embedding` (pgvector).
- Hybrid score: `semantic_sim * w + keyword_rank * (1-w)`; tune w on the
  evaluation set.
- Filters: date range, source type, sender — from query parsing (simple
  rules first, LLM extraction later if time).

## Ask Recall

- Prompt contract: answer ONLY from provided chunks; cite item IDs;
  respond "not found in your captured information" when confidence low.
- Post-process: verify every citation ID exists in retrieved set
  (drop hallucinated citations).

## Testing

- Golden eval set: seeded demo chat export + 10 questions with expected
  source items; assert recall@5 ≥ target before submission.
