# Design — Memory Core
Tables: projects(id, owner_id, name), memories(id, project_id, type[decision|bug|preference|spec|note], content, embedding vector(768), importance int, last_recalled_at, created_by, created_at), hauntings(id, memory_a, memory_b, reason, status).
Score = 0.6*cosine + 0.25*recency_decay(last_recalled_at) + 0.15*importance/5.
Contradiction check: on insert, fetch top 3 similar (cosine>0.85), ask Gemini "do these conflict? JSON {conflict, reason}".
