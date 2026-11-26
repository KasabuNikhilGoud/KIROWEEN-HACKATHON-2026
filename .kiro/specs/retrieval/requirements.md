# Spec: Universal Search & Ask Recall

## Requirements

- US-1: As a user, I want to search across all captured information using
  natural language and get results with original source context.
  - Acceptance criteria:
    - [ ] Hybrid retrieval: pgvector semantic similarity + keyword match
    - [ ] Results show original message/document, sender, date, source
    - [ ] Empty/failed index returns graceful empty state, not errors
- US-2: As a user, I want to ask questions ("what was the internship link
  sent last month?") and get an answer grounded in my data.
  - Acceptance criteria:
    - [ ] Retrieves top-k chunks, generates cited answer via LLM adapter
    - [ ] Every claim links to its source item; "I don't know" when
      retrieval is weak (no hallucinated answers)
    - [ ] Answer renders alongside a source timeline

## Design

- `services/search.py` — embed query → pgvector top-k → rerank/merge with
  tsvector keyword results.
- `services/ask.py` — retrieve → prompt with citations → parse citations →
  return `{answer, citations[]}`.
- Frontend: search page + Ask Recall chat UI; citation chips open source
  context modal.

## Tasks

- [ ] Hybrid search endpoint (`GET /search?q=`)
- [ ] Ask Recall endpoint (`POST /ask`)
- [ ] Citation parsing + source-context payload
- [ ] Search UI
- [ ] Ask Recall UI + source timeline
- [ ] Evaluation set: 10 real questions against demo data
