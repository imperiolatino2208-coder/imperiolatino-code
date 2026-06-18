-- Ejecuta esto en Supabase > SQL Editor si todavía no tienes creada la tabla.
create table if not exists public.clan_state (
  id smallint primary key default 1,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint clan_state_singleton check (id = 1)
);

alter table public.clan_state enable row level security;

drop policy if exists "clan_state_select" on public.clan_state;
create policy "clan_state_select"
on public.clan_state
for select
to anon
using (true);

drop policy if exists "clan_state_insert" on public.clan_state;
create policy "clan_state_insert"
on public.clan_state
for insert
to anon
with check (id = 1);

drop policy if exists "clan_state_update" on public.clan_state;
create policy "clan_state_update"
on public.clan_state
for update
to anon
using (id = 1)
with check (id = 1);
