-- Haunt schema. Run in Supabase SQL editor (free tier). Enable Google under Authentication > Providers.
create extension if not exists vector;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null default 'My project',
  created_at timestamptz not null default now()
);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  type text not null check (type in ('decision','bug','preference','spec','note')),
  content text not null,
  importance int not null default 3 check (importance between 1 and 5),
  embedding vector(768),
  fts tsvector generated always as (to_tsvector('english', content)) stored,
  created_by text not null default 'agent',
  created_at timestamptz not null default now(),
  last_recalled_at timestamptz
);
create index on public.memories using gin (fts);
create index on public.memories using hnsw (embedding vector_cosine_ops);

create table public.hauntings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  memory_a uuid not null references public.memories(id) on delete cascade,
  memory_b uuid not null references public.memories(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.memories enable row level security;
alter table public.hauntings enable row level security;

create policy "own projects" on public.projects for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own memories" on public.memories for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));
create policy "own hauntings" on public.hauntings for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

grant select, insert, update, delete on public.projects, public.memories, public.hauntings to authenticated;

-- Hybrid recall: 0.6 similarity + 0.25 recency (30-day fade) + 0.15 importance. Marks results as recalled.
create or replace function public.match_memories(p_project uuid, p_query text, p_embedding vector(768), p_limit int default 5)
returns table (id uuid, type text, content text, score float)
language sql as $$
  with scored as (
    select m.id, m.type, m.content,
      0.6 * coalesce(case when p_embedding is not null and m.embedding is not null then 1 - (m.embedding <=> p_embedding) end,
                     least(1, ts_rank(m.fts, plainto_tsquery('english', p_query)) * 10))
      + 0.25 * greatest(0, 1 - extract(epoch from now() - coalesce(m.last_recalled_at, m.created_at)) / (30*86400))
      + 0.15 * m.importance / 5.0 as score
    from public.memories m
    where m.project_id = p_project
      and (p_embedding is not null or m.fts @@ plainto_tsquery('english', p_query))
    order by score desc limit p_limit
  ), touched as (
    update public.memories set last_recalled_at = now() where id in (select scored.id from scored)
  )
  select * from scored order by score desc;
$$;

-- Flags near-duplicate memories of the same type as hauntings for human review.
create or replace function public.detect_hauntings(new_id uuid) returns void language sql as $$
  insert into public.hauntings (project_id, memory_a, memory_b, reason)
  select n.project_id, o.id, n.id, 'Similar ' || n.type || ' memories may contradict each other.'
  from public.memories n join public.memories o
    on o.project_id = n.project_id and o.id <> n.id and o.type = n.type
  where n.id = new_id and n.embedding is not null and o.embedding is not null
    and 1 - (o.embedding <=> n.embedding) > 0.85
  limit 3;
$$;
