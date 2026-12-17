-- Tables du CMS du portail (base Supabase gratuite « ei-studio », organisation EI Team).
-- Migration « portail_contenu_cms ». S'appuie sur public.is_member() créée par EI Studio.
create table public.portail_contenu (
  cle text primary key check (cle = 'portail'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  updated_by text
);
create table public.portail_contenu_historique (
  id bigint generated always as identity primary key,
  cle text not null,
  data jsonb not null,
  updated_at timestamptz not null,
  updated_by text
);
alter table public.portail_contenu enable row level security;
alter table public.portail_contenu_historique enable row level security;

create policy portail_contenu_select on public.portail_contenu for select to anon, authenticated using (true);
create policy portail_contenu_insert on public.portail_contenu for insert to authenticated with check ((select public.is_member()));
create policy portail_contenu_update on public.portail_contenu for update to authenticated using ((select public.is_member())) with check ((select public.is_member()));
create policy portail_contenu_delete on public.portail_contenu for delete to authenticated using ((select public.is_member()));
create policy portail_historique_select on public.portail_contenu_historique for select to authenticated using ((select public.is_member()));

revoke all on public.portail_contenu, public.portail_contenu_historique from anon, authenticated;
grant select on public.portail_contenu to anon;
grant select, insert, update, delete on public.portail_contenu to authenticated;
grant select on public.portail_contenu_historique to authenticated;

-- Signature et date posées par le serveur, jamais par le navigateur.
create function public.portail_contenu_signer() returns trigger
language plpgsql set search_path to '' as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.jwt() ->> 'email', new.updated_by);
  return new;
end $$;
create trigger portail_contenu_signer before insert or update on public.portail_contenu
  for each row execute function public.portail_contenu_signer();

-- Historique : chaque version remplacée ou supprimée est conservée (30 dernières).
create function public.portail_contenu_archiver() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  insert into public.portail_contenu_historique (cle, data, updated_at, updated_by)
  values (old.cle, old.data, old.updated_at, old.updated_by);
  delete from public.portail_contenu_historique h
  where h.id not in (select id from public.portail_contenu_historique order by id desc limit 30);
  return null;
end $$;
create trigger portail_contenu_archiver after update or delete on public.portail_contenu
  for each row execute function public.portail_contenu_archiver();
revoke execute on function public.portail_contenu_signer(), public.portail_contenu_archiver() from public, anon, authenticated;
