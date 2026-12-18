-- Éclaireurs : niveau d'apparition des fiches, réglé par un administrateur (base gratuite « ei-studio »).
-- Migration « eclaireurs_rangs ». Niveaux : 1 à la une, 2 mise en avant, 4 en retrait ; pas de ligne = ordre habituel.
create table public.eclaireurs_rangs (
  fiche text primary key check (fiche ~ '^[a-z0-9-]{2,60}$'),
  niveau smallint not null check (niveau in (1, 2, 4)),
  modifie_le timestamptz not null default now(),
  modifie_par text check (modifie_par is null or char_length(modifie_par) <= 200)
);
alter table public.eclaireurs_rangs enable row level security;
create policy eclaireurs_rangs_lecture on public.eclaireurs_rangs for select to anon, authenticated using (true);
create policy eclaireurs_rangs_ajout on public.eclaireurs_rangs for insert to authenticated with check ((select public.is_member()));
create policy eclaireurs_rangs_modification on public.eclaireurs_rangs for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
create policy eclaireurs_rangs_suppression on public.eclaireurs_rangs for delete to authenticated using ((select public.is_member()));
revoke all on public.eclaireurs_rangs from anon, authenticated;
grant select on public.eclaireurs_rangs to anon;
grant select, insert, update, delete on public.eclaireurs_rangs to authenticated;
