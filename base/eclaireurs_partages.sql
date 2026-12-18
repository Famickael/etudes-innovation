-- Éclaireurs : pratiques partagées par les conseillers (base Supabase gratuite « ei-studio », organisation EI Team).
-- Migration « eclaireurs_partages ». S'appuie sur public.is_member() créée par EI Studio.
-- Un visiteur dépose un partage « en_attente » ; seul un membre le valide, le corrige, le refuse ou le supprime.
-- Texte simple uniquement : les chevrons sont refusés par la base elle-même.
create table public.eclaireurs_partages (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (char_length(titre) between 3 and 140 and titre !~ '[<>]'),
  transition text not null check (transition in ('ecologique', 'numerique', 'demographique')),
  entreprise text not null check (char_length(entreprise) between 3 and 140 and entreprise !~ '[<>]'),
  lieu text check (lieu is null or (char_length(lieu) <= 100 and lieu !~ '[<>]')),
  description text not null check (char_length(description) between 20 and 1500 and description !~ '[<>]'),
  equipe text check (equipe is null or (char_length(equipe) <= 600 and equipe !~ '[<>]')),
  effet text check (effet is null or (char_length(effet) <= 600 and effet !~ '[<>]')),
  source text check (source is null or (char_length(source) <= 300 and source !~ '[<>]')),
  auteur text check (auteur is null or (char_length(auteur) <= 60 and auteur !~ '[<>]')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'valide', 'refuse')),
  motif_refus text check (motif_refus is null or char_length(motif_refus) <= 500),
  cree_le timestamptz not null default now(),
  traite_le timestamptz,
  traite_par text
);
alter table public.eclaireurs_partages enable row level security;

create policy eclaireurs_lecture_publique on public.eclaireurs_partages for select to anon using (statut = 'valide');
create policy eclaireurs_proposition on public.eclaireurs_partages for insert to anon
  with check (statut = 'en_attente' and traite_le is null and traite_par is null and motif_refus is null);
create policy eclaireurs_membres_lecture on public.eclaireurs_partages for select to authenticated
  using (statut = 'valide' or (select public.is_member()));
create policy eclaireurs_membres_ajout on public.eclaireurs_partages for insert to authenticated
  with check ((select public.is_member()) or statut = 'en_attente');
create policy eclaireurs_membres_modification on public.eclaireurs_partages for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
create policy eclaireurs_membres_suppression on public.eclaireurs_partages for delete to authenticated
  using ((select public.is_member()));

-- Le visiteur ne peut écrire que les champs du formulaire : statut, dates et validation restent au serveur.
revoke all on public.eclaireurs_partages from anon, authenticated;
grant select on public.eclaireurs_partages to anon;
grant insert (titre, transition, entreprise, lieu, description, equipe, effet, source, auteur) on public.eclaireurs_partages to anon;
grant select, insert, update, delete on public.eclaireurs_partages to authenticated;

-- Garde-fou : pas plus de 200 partages en attente.
create function public.eclaireurs_limite_attente() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if new.statut = 'en_attente' and (select count(*) from public.eclaireurs_partages where statut = 'en_attente') >= 200 then
    raise exception 'Trop de partages en attente de validation. Merci de réessayer plus tard.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger eclaireurs_limite_attente before insert on public.eclaireurs_partages
  for each row execute function public.eclaireurs_limite_attente();
revoke execute on function public.eclaireurs_limite_attente() from public, anon, authenticated;
