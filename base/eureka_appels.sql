-- Eurêka : appels à idées gérés en base (base Supabase gratuite « ei-studio », organisation EI Team).
-- Migration « eureka_appels ». S'appuie sur public.is_member() créée par EI Studio.
-- Les appels sont créés et modifiés par l'équipe Études & Innovation, en mode administrateur.
-- Les visiteurs lisent seulement les appels publiés. L'état (à venir, ouvert, clos) se déduit des dates.
-- Tant qu'aucun appel n'est publié ici, la page montre les appels d'exemple écrits dans eureka/index.html.
create table public.eureka_appels (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  titre text not null check (char_length(titre) between 3 and 90 and titre !~ '[<>]'),
  porteur text not null check (char_length(porteur) between 2 and 80 and porteur !~ '[<>]'),
  accroche text not null check (char_length(accroche) between 10 and 300 and accroche !~ '[<>]'),
  question text not null check (char_length(question) between 10 and 300 and question !~ '[<>]'),
  contexte text not null check (char_length(contexte) between 10 and 1200 and contexte !~ '[<>]'),
  attendus text[] not null default '{}' check (cardinality(attendus) <= 8 and array_to_string(attendus, ' ') !~ '[<>]' and char_length(array_to_string(attendus, ' ')) <= 1200),
  criteres text[] not null default '{}' check (cardinality(criteres) <= 8 and array_to_string(criteres, ' ') !~ '[<>]' and char_length(array_to_string(criteres, ' ')) <= 1200),
  selection_qui text check (selection_qui is null or (char_length(selection_qui) <= 80 and selection_qui !~ '[<>]')),
  selection_quand text check (selection_quand is null or selection_quand ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
  ouverture date not null,
  echeance date not null,
  bilan text check (bilan is null or (char_length(bilan) <= 800 and bilan !~ '[<>]')),
  picto text not null default 'dialogue' check (picto in ('entreprise', 'dialogue', 'feuille', 'accueil', 'diplome', 'donnees', 'hybride', 'parcours')),
  teinte text not null default '#2f80c2' check (teinte ~ '^#[0-9a-f]{6}$'),
  publie boolean not null default true,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz,
  modifie_par text,
  check (echeance >= ouverture)
);
alter table public.eureka_appels enable row level security;

create policy eureka_appels_lecture_publique on public.eureka_appels for select to anon using (publie);
create policy eureka_appels_membres_lecture on public.eureka_appels for select to authenticated
  using (publie or (select public.is_member()));
create policy eureka_appels_membres_ajout on public.eureka_appels for insert to authenticated
  with check ((select public.is_member()));
create policy eureka_appels_membres_modification on public.eureka_appels for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
create policy eureka_appels_membres_suppression on public.eureka_appels for delete to authenticated
  using ((select public.is_member()));

revoke all on public.eureka_appels from anon, authenticated;
grant select (id, titre, porteur, accroche, question, contexte, attendus, criteres, selection_qui, selection_quand, ouverture, echeance, bilan, picto, teinte) on public.eureka_appels to anon;
grant select, insert, update, delete on public.eureka_appels to authenticated;
