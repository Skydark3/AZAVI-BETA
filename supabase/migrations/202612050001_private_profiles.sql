-- Fase 2A only. Execute once against the intended development project.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Mi perfil'
    check (char_length(btrim(name)) between 1 and 80 and name !~ '[[:cntrl:]]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select on table public.profiles to authenticated;
grant insert (id,name) on public.profiles to authenticated;
grant update (name) on public.profiles to authenticated;

create policy profiles_select_own on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create function public.profiles_protect_fields()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
    raise exception 'Reserved profile fields cannot be changed' using errcode = '42501';
  end if;
  new.name := btrim(new.name);
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.profiles_protect_fields() from public, anon, authenticated;
create trigger profiles_before_update before update on public.profiles
  for each row execute function public.profiles_protect_fields();

-- No trigger on auth.users: malformed user metadata cannot block sign-up.
-- The application creates/retries a missing profile after verified getUser().
commit;
