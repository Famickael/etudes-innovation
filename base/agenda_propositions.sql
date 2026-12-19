-- Agenda : événements proposés par les visiteurs (base Supabase gratuite « ei-studio », organisation EI Team).
-- Migration « agenda_propositions ». S'appuie sur public.is_member() créée par EI Studio.
-- Un visiteur dépose une proposition ; il ne peut ni la relire ni lire celles des autres. Seul un membre
-- les lit, les marque (retenue, refusée) ou les supprime. L'agenda publié reste le fichier data/agenda.json :
-- retenir une proposition ne publie rien. Texte simple uniquement : les chevrons sont refusés par la base.
create table public.agenda_propositions (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (char_length(titre) between 3 and 90 and titre !~ '[<>]'),
  jour date not null check (jour >= date '2026-01-01' and jour <= date '2035-12-31'),
  format text not null check (format in ('atelier', 'webinaire', 'rencontre', 'autre')),
  lieu text check (lieu is null or (char_length(lieu) <= 120 and lieu !~ '[<>]')),
  description text not null check (char_length(description) between 10 and 600 and description !~ '[<>]'),
  fonction text check (fonction is null or (char_length(fonction) <= 80 and fonction !~ '[<>]')),
  prenom text check (prenom is null or (char_length(prenom) <= 40 and prenom !~ '[<>]')),
  navigateur uuid not null,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'retenue', 'refusee')),
  cree_le timestamptz not null default now(),
  traite_le timestamptz,
  traite_par text
);
create index agenda_propositions_statut on public.agenda_propositions (statut, jour);
create index agenda_propositions_navigateur on public.agenda_propositions (navigateur);
alter table public.agenda_propositions enable row level security;

create policy agenda_depot on public.agenda_propositions for insert to anon
  with check (statut = 'en_attente' and traite_le is null and traite_par is null);
create policy agenda_membres_lecture on public.agenda_propositions for select to authenticated
  using ((select public.is_member()));
create policy agenda_membres_modification on public.agenda_propositions for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
create policy agenda_membres_suppression on public.agenda_propositions for delete to authenticated
  using ((select public.is_member()));

revoke all on public.agenda_propositions from anon, authenticated;
grant insert (titre, jour, format, lieu, description, fonction, prenom, navigateur) on public.agenda_propositions to anon;
grant select, update, delete on public.agenda_propositions to authenticated;

-- Garde-fous : pas plus de 100 propositions en attente au total, ni plus de 5 par navigateur.
create function public.agenda_limite_attente() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if (select count(*) from public.agenda_propositions where statut = 'en_attente') >= 100 then
    raise exception 'Trop de propositions sont en attente. Merci de réessayer plus tard.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.agenda_propositions where statut = 'en_attente' and navigateur = new.navigateur) >= 5 then
    raise exception 'Vous avez déjà cinq propositions en attente. Merci d''attendre leur traitement.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger agenda_limite_attente before insert on public.agenda_propositions
  for each row execute function public.agenda_limite_attente();
revoke execute on function public.agenda_limite_attente() from public, anon, authenticated;
