alter table tasks alter column embedding type vector(1536);
alter table volunteers alter column embedding type vector(1536);
drop function if exists match_volunteers;
create or replace function match_volunteers(
  query_embedding vector(1536), match_count int default 5
)
returns table(id uuid, name text, email text, hard_skills text[],
  soft_skills text[], interests text[], availability text,
  location text, experience text, bio text, similarity float)
language sql stable as $$
  select id, name, email, hard_skills, soft_skills,
    interests, availability, location, experience, bio,
    1 - (embedding <=> query_embedding) as similarity
  from volunteers where embedding is not null
  order by embedding <=> query_embedding limit match_count;
$$;

drop function if exists match_tasks;
create or replace function match_tasks(
  query_embedding vector(1536), match_count int default 3
)
returns table(id uuid, title text, description text, similarity float)
language sql stable as $$
  select id, title, description,
    1 - (embedding <=> query_embedding) as similarity
  from tasks where embedding is not null
  order by embedding <=> query_embedding limit match_count;
$$;
