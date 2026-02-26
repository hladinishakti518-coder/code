-- Функция семантического поиска по урокам тенанта
create or replace function match_lessons(
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  p_tenant_id uuid
)
returns table (
  id uuid,
  title text,
  summary text,
  similarity float
)
language sql stable
as $$
  select
    l.id,
    l.title,
    l.summary,
    1 - (l.embeddings <=> query_embedding) as similarity
  from lessons l
  join courses c on c.id = l.course_id
  where
    c.tenant_id = p_tenant_id
    and l.embeddings is not null
    and 1 - (l.embeddings <=> query_embedding) > match_threshold
  order by l.embeddings <=> query_embedding
  limit match_count;
$$;
