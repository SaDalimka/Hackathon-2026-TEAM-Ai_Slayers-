-- Supabase migration: AI-birzha social tasks (pgvector + matching)

-- pgcrypto is required for gen_random_uuid() in many Postgres setups.
create extension if not exists pgcrypto;

-- Enable pgvector extension (Supabase typically supports it; keeping idempotent).
create extension if not exists vector;

-- Table: tasks
create table if not exists tasks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  skills_hard text[] default '{}',
  skills_soft text[] default '{}',
  date timestamp with time zone,
  duration_hours int,
  location_type text check (location_type in ('onsite', 'online')),
  city text,
  address text,
  volunteers_needed int default 1,
  volunteers_filled int default 0,
  reward text,
  category text,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  status text default 'active' check (status in ('active', 'closed', 'completed')),
  embedding vector(768),
  created_at timestamp with time zone default now()
);

-- Table: volunteers
create table if not exists volunteers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text unique,
  hard_skills text[] default '{}',
  soft_skills text[] default '{}',
  interests text[] default '{}',
  availability text,
  location text,
  experience text,
  bio text,
  embedding vector(768),
  created_at timestamp with time zone default now()
);

-- Table: applications
create table if not exists applications (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references tasks(id) on delete cascade,
  volunteer_id uuid references volunteers(id) on delete cascade,
  match_score float,
  match_explanation text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  verified boolean default false,
  verification_comment text,
  created_at timestamp with time zone default now()
);

-- Vector indexes (cosine similarity)
create index if not exists tasks_embedding_idx
  on tasks using ivfflat (embedding vector_cosine_ops);

create index if not exists volunteers_embedding_idx
  on volunteers using ivfflat (embedding vector_cosine_ops);

-- Function: match volunteers by embeddings with cosine similarity
create or replace function match_volunteers(
  query_embedding vector(768),
  match_count int default 5
)
returns table (
  id uuid,
  name text,
  hard_skills text[],
  soft_skills text[],
  interests text[],
  availability text,
  location text,
  experience text,
  bio text,
  similarity float
)
language sql stable
as $$
  select
    id, name, hard_skills, soft_skills,
    interests, availability, location, experience, bio,
    1 - (embedding <=> query_embedding) as similarity
  from volunteers
  where embedding is not null
  order by embedding <=> query_embedding
  limit match_count;
$$;

