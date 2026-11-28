# Requirements — Memory Core
1. WHEN an agent calls `remember` with text and type THEN the system SHALL store it with embedding, project, author, timestamp.
2. WHEN an agent calls `recall` with a query THEN the system SHALL return the top 5 memories ranked by similarity x recency x importance.
3. WHEN a new memory contradicts an existing one (LLM check) THEN the system SHALL create a "haunting" for human review.
4. Memories not recalled for 30 days SHALL be marked "fading".
5. A user SHALL only see memories of projects they belong to (RLS).
