-- SaaS Builder Database Schema

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Projects table
create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null default auth.uid(),
  idea_text text not null,
  status text not null default 'draft' check (status in (
    'draft', 'researching', 'awaiting_approval', 'building', 'deploying', 'live', 'failed'
  )),
  research jsonb default null,
  template text not null default 'saas-landing',
  deploy_url text default null,
  error text default null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table projects enable row level security;

-- Users can read their own projects
create policy "Users can read own projects"
  on projects for select
  using (auth.uid() = user_id);

-- Users can insert their own projects
create policy "Users can insert own projects"
  on projects for insert
  with check (auth.uid() = user_id);

-- Users can update their own projects
create policy "Users can update own projects"
  on projects for update
  using (auth.uid() = user_id);

-- Tasks table for tracking workflow state
create table if not exists tasks (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references projects(id) on delete cascade,
  type text not null check (type in ('research', 'approval', 'build', 'deploy')),
  status text not null default 'pending' check (status in ('pending', 'running', 'completed', 'failed')),
  output jsonb default null,
  error text default null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table tasks enable row level security;

create policy "Users can read own tasks"
  on tasks for select
  using (
    auth.uid() = (select user_id from projects where id = project_id)
  );

create policy "Users can insert tasks for own projects"
  on tasks for insert
  with check (
    auth.uid() = (select user_id from projects where id = project_id)
  );

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger projects_updated_at
  before update on projects
  for each row execute function update_updated_at();

create trigger tasks_updated_at
  before update on tasks
  for each row execute function update_updated_at();

-- Index for faster queries
create index idx_projects_user_id on projects(user_id);
create index idx_tasks_project_id on tasks(project_id);
