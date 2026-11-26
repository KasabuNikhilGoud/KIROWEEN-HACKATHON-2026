-- Semantic search RPC function using pgvector
-- Call via: db.rpc('search_items', {'query_embedding': [...], 'user_id_param': '...', 'match_count': 10})
--
-- For optional date/type filtering use the extended parameter set shown below.

CREATE OR REPLACE FUNCTION search_items(
    query_embedding vector(1536),
    user_id_param text,
    match_count int DEFAULT 10,
    date_from_param timestamptz DEFAULT NULL,
    date_to_param timestamptz DEFAULT NULL,
    source_type_param text DEFAULT NULL
)
RETURNS TABLE(
    id uuid,
    content text,
    sender text,
    item_timestamp timestamptz,
    source_id uuid,
    source_type text,
    similarity float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        i.id,
        i.content,
        i.sender,
        i.item_timestamp,
        i.source_id,
        s.type AS source_type,
        1 - (i.embedding <=> query_embedding) AS similarity
    FROM items i
    JOIN sources s ON i.source_id = s.id
    WHERE
        s.user_id = user_id_param
        AND i.embedding IS NOT NULL
        AND (date_from_param IS NULL OR i.item_timestamp >= date_from_param)
        AND (date_to_param IS NULL OR i.item_timestamp <= date_to_param)
        AND (source_type_param IS NULL OR s.type = source_type_param)
    ORDER BY i.embedding <=> query_embedding
    LIMIT match_count;
$$;

-- Keyword search using tsvector / tsquery
-- Call via: db.rpc('keyword_search_items', {'query_text': '...', 'user_id_param': '...', 'match_count': 10})

CREATE OR REPLACE FUNCTION keyword_search_items(
    query_text text,
    user_id_param text,
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    sender text,
    item_timestamp timestamptz,
    source_id uuid,
    source_type text,
    rank float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        i.id,
        i.content,
        i.sender,
        i.item_timestamp,
        i.source_id,
        s.type AS source_type,
        ts_rank(
            to_tsvector('english', i.content),
            plainto_tsquery('english', query_text)
        ) AS rank
    FROM items i
    JOIN sources s ON i.source_id = s.id
    WHERE
        s.user_id = user_id_param
        AND to_tsvector('english', i.content) @@ plainto_tsquery('english', query_text)
    ORDER BY rank DESC
    LIMIT match_count;
$$;
