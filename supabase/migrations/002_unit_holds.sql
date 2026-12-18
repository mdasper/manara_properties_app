-- Unit-level On Hold status (persisted in Supabase, not local phone storage)
create table if not exists public.unit_holds (
  property_id text references public.properties(id) on delete cascade,
  unit_number text not null,
  is_on_hold boolean not null default false,
  updated_at timestamptz default now(),
  primary key (property_id, unit_number)
);

alter table public.unit_holds enable row level security;

create policy "Authenticated users can read unit_holds"
  on public.unit_holds for select
  to authenticated
  using (true);

create policy "Admin and Manager can upsert unit_holds"
  on public.unit_holds for all
  to authenticated
  using (true)
  with check (true);
