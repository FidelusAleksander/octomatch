-- profiles table: stores minimal GitHub user info
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  github_login text not null,
  avatar_url text,
  updated_at timestamptz default now()
);

-- leaderboard_entries table
create table if not exists leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  moves integer not null check (moves > 0),
  damage integer not null check (damage >= 0),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Index for fast leaderboard queries (moves ASC, damage ASC, completed_at ASC)
create index if not exists leaderboard_ranking_idx
  on leaderboard_entries(moves asc, damage asc, completed_at asc);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table leaderboard_entries enable row level security;

-- Profiles: users can read all profiles, only update their own
create policy "profiles_select" on profiles for select using (true);
create policy "profiles_insert" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on profiles for update using (auth.uid() = id);

-- Leaderboard: everyone can read, users can only insert their own scores
create policy "leaderboard_select" on leaderboard_entries for select using (true);
create policy "leaderboard_insert" on leaderboard_entries for insert
  with check (auth.uid() = user_id);

-- Function: upsert profile from auth metadata on sign-in
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, github_login, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'user_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    github_login = excluded.github_login,
    avatar_url = excluded.avatar_url,
    updated_at = now();
  return new;
end;
$$;

-- Trigger: automatically upsert profile when a user signs in
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
