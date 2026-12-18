-- Eurêka : idées déposées et soutiens (base Supabase gratuite « ei-studio », organisation EI Team).
-- Migration « eureka_idees ». S'appuie sur public.is_member() créée par EI Studio.
-- Un visiteur dépose une idée « en_attente » ; seul un membre la publie, la corrige, la refuse ou la supprime.
-- Aucune donnée personnelle : la colonne « navigateur » est un identifiant aléatoire tiré par la page,
-- jamais renvoyé aux visiteurs. Texte simple uniquement : les chevrons sont refusés par la base elle-même.
create table public.eureka_idees (
  id uuid primary key default gen_random_uuid(),
  appel text not null check (appel ~ '^[a-z0-9-]{2,60}$'),
  titre text not null check (char_length(titre) between 3 and 90 and titre !~ '[<>]'),
  resume text not null check (char_length(resume) between 20 and 800 and resume !~ '[<>]'),
  benefice text check (benefice is null or (char_length(benefice) <= 200 and benefice !~ '[<>]')),
  hypothese text check (hypothese is null or (char_length(hypothese) <= 300 and hypothese !~ '[<>]')),
  fonction text not null check (char_length(fonction) between 2 and 80 and fonction !~ '[<>]'),
  prenom text check (prenom is null or (char_length(prenom) <= 40 and prenom !~ '[<>]')),
  navigateur uuid not null,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'publiee', 'refusee')),
  suivi text not null default 'deposee' check (suivi in ('deposee', 'etude', 'retenue', 'non_retenue', 'projet')),
  justification text check (justification is null or (char_length(justification) <= 500 and justification !~ '[<>]')),
  lien_projet text check (lien_projet is null or (char_length(lien_projet) <= 300 and lien_projet ~ '^https://[^[:space:]<>"]+$')),
  motif_refus text check (motif_refus is null or char_length(motif_refus) <= 500),
  cree_le timestamptz not null default now(),
  traite_le timestamptz,
  traite_par text
);
create index eureka_idees_statut on public.eureka_idees (statut, appel);
create index eureka_idees_navigateur on public.eureka_idees (navigateur);
alter table public.eureka_idees enable row level security;

create policy eureka_lecture_publique on public.eureka_idees for select to anon using (statut = 'publiee');
create policy eureka_depot on public.eureka_idees for insert to anon
  with check (statut = 'en_attente' and suivi = 'deposee' and justification is null and lien_projet is null
    and motif_refus is null and traite_le is null and traite_par is null);
create policy eureka_membres_lecture on public.eureka_idees for select to authenticated
  using (statut = 'publiee' or (select public.is_member()));
create policy eureka_membres_ajout on public.eureka_idees for insert to authenticated
  with check ((select public.is_member()));
create policy eureka_membres_modification on public.eureka_idees for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
create policy eureka_membres_suppression on public.eureka_idees for delete to authenticated
  using ((select public.is_member()));

-- Le visiteur n'écrit que les champs du formulaire et ne lit ni l'identifiant de navigateur ni le motif de refus.
revoke all on public.eureka_idees from anon, authenticated;
grant select (id, appel, titre, resume, benefice, hypothese, fonction, prenom, suivi, justification, lien_projet, cree_le)
  on public.eureka_idees to anon;
grant insert (appel, titre, resume, benefice, hypothese, fonction, prenom, navigateur) on public.eureka_idees to anon;
grant select, insert, update, delete on public.eureka_idees to authenticated;

-- Garde-fous : pas plus de 200 idées en attente au total, ni plus de 10 par navigateur.
create function public.eureka_limite_attente() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if new.statut = 'en_attente' then
    if (select count(*) from public.eureka_idees where statut = 'en_attente') >= 200 then
      raise exception 'Trop d''idées sont en attente de relecture. Merci de réessayer plus tard.' using errcode = 'P0001';
    end if;
    if (select count(*) from public.eureka_idees where statut = 'en_attente' and navigateur = new.navigateur) >= 10 then
      raise exception 'Vous avez déjà dix idées en attente de relecture. Merci d''attendre leur publication.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
create trigger eureka_limite_attente before insert on public.eureka_idees
  for each row execute function public.eureka_limite_attente();
revoke execute on function public.eureka_limite_attente() from public, anon, authenticated;

-- Soutiens : une ligne par idée et par navigateur. Les visiteurs n'y accèdent que par les fonctions ci-dessous.
create table public.eureka_soutiens (
  idee uuid not null references public.eureka_idees (id) on delete cascade,
  navigateur uuid not null,
  cree_le timestamptz not null default now(),
  primary key (idee, navigateur)
);
alter table public.eureka_soutiens enable row level security;
create policy eureka_soutiens_membres_lecture on public.eureka_soutiens for select to authenticated
  using ((select public.is_member()));
create policy eureka_soutiens_membres_suppression on public.eureka_soutiens for delete to authenticated
  using ((select public.is_member()));
revoke all on public.eureka_soutiens from anon, authenticated;
grant select, delete on public.eureka_soutiens to authenticated;

-- Lecture de la page en un seul appel : idées publiées avec leur nombre de soutiens, idées du visiteur
-- encore en relecture (ou non publiées), et compteurs du bandeau (idées reçues hors refus, contributeurs).
create function public.eureka_lire(p_navigateur uuid default null) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'idees', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'appel', i.appel, 'titre', i.titre, 'resume', i.resume, 'benefice', i.benefice,
        'hypothese', i.hypothese, 'fonction', i.fonction, 'prenom', i.prenom, 'suivi', i.suivi,
        'justification', i.justification, 'lien_projet', i.lien_projet, 'cree_le', i.cree_le,
        'soutiens', (select count(*) from public.eureka_soutiens s where s.idee = i.id),
        'soutenue', p_navigateur is not null and exists (
          select 1 from public.eureka_soutiens s where s.idee = i.id and s.navigateur = p_navigateur),
        'mienne', p_navigateur is not null and i.navigateur = p_navigateur
      ) order by i.cree_le)
      from public.eureka_idees i where i.statut = 'publiee'), '[]'::jsonb),
    'miennes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'appel', i.appel, 'titre', i.titre, 'resume', i.resume, 'statut', i.statut, 'cree_le', i.cree_le
      ) order by i.cree_le)
      from public.eureka_idees i
      where p_navigateur is not null and i.navigateur = p_navigateur and i.statut <> 'publiee'), '[]'::jsonb),
    'compteurs', jsonb_build_object(
      'recues', (select count(*) from public.eureka_idees where statut <> 'refusee'),
      'contributeurs', (select count(distinct navigateur) from public.eureka_idees where statut <> 'refusee'),
      'derniere', (select max(cree_le) from public.eureka_idees where statut <> 'refusee'),
      'par_appel', coalesce((
        select jsonb_object_agg(t.appel, t.n)
        from (select appel, count(*) as n from public.eureka_idees where statut <> 'refusee' group by appel) t), '{}'::jsonb)
    )
  );
$$;

-- Soutenir ou retirer son soutien : renvoie le nouveau nombre de soutiens de l'idée.
create function public.eureka_soutenir(p_idee uuid, p_navigateur uuid, p_actif boolean) returns integer
language plpgsql security definer set search_path to '' as $$
begin
  if p_idee is null or p_navigateur is null or p_actif is null then
    raise exception 'Demande incomplète.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.eureka_idees where id = p_idee and statut = 'publiee') then
    raise exception 'Cette idée n''est pas publiée.' using errcode = 'P0001';
  end if;
  if p_actif then
    insert into public.eureka_soutiens (idee, navigateur) values (p_idee, p_navigateur) on conflict do nothing;
  else
    delete from public.eureka_soutiens where idee = p_idee and navigateur = p_navigateur;
  end if;
  return (select count(*) from public.eureka_soutiens where idee = p_idee);
end $$;

revoke execute on function public.eureka_lire(uuid) from public;
revoke execute on function public.eureka_soutenir(uuid, uuid, boolean) from public;
grant execute on function public.eureka_lire(uuid) to anon, authenticated;
grant execute on function public.eureka_soutenir(uuid, uuid, boolean) to anon, authenticated;
