-- Eurêka : chacun peut créer son appel à idées et ne gérer que le sien (base Supabase gratuite « ei-studio »).
-- Migration « eureka_gestion ». Suite de eureka_idees.sql et eureka_appels.sql.
-- Le créateur n'a pas de compte : la page tire pour lui une clé de gestion aléatoire (colonne « cle »), gardée dans
-- son navigateur et dans un lien de gestion. Cette clé n'est jamais renvoyée aux visiteurs. Avec elle, il modifie
-- son appel et relit les idées qu'il reçoit, par les fonctions ci-dessous. Un appel créé ainsi n'est mis en ligne
-- qu'après validation par un membre de l'équipe Études & Innovation (colonne « publie »).
alter table public.eureka_appels
  add column nature text not null default 'selection' check (nature in ('selection', 'contribution')),
  add column equipe text not null default 'libre' check (equipe in ('seul', 'libre', 'obligatoire')),
  add column cle uuid,
  add column valide_le timestamptz;
create index eureka_appels_cle on public.eureka_appels (cle);
grant select (nature, equipe) on public.eureka_appels to anon;

alter table public.eureka_idees
  add column equipe text check (equipe is null or (char_length(equipe) <= 200 and equipe !~ '[<>]'));
grant select (equipe) on public.eureka_idees to anon;
grant insert (equipe) on public.eureka_idees to anon;

-- Lecture de la page : la même qu'avant, avec l'équipe de chaque idée.
create or replace function public.eureka_lire(p_navigateur uuid default null) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'idees', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'appel', i.appel, 'titre', i.titre, 'resume', i.resume, 'benefice', i.benefice,
        'hypothese', i.hypothese, 'fonction', i.fonction, 'prenom', i.prenom, 'equipe', i.equipe, 'suivi', i.suivi,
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

-- Créer son appel : enregistré non publié, en attente de validation par l'équipe. Renvoie son identifiant.
create function public.eureka_creer_appel(p_cle uuid, p jsonb) returns text
language plpgsql security definer set search_path to '' as $$
declare v_id text;
begin
  if p_cle is null or p is null then
    raise exception 'Demande incomplète.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.eureka_appels where cle is not null and not publie and valide_le is null) >= 30 then
    raise exception 'Trop d''appels attendent déjà une validation. Merci de réessayer plus tard.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.eureka_appels where cle = p_cle) >= 5 then
    raise exception 'Cinq appels au plus par lien de gestion.' using errcode = 'P0001';
  end if;
  v_id := 'a-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
  insert into public.eureka_appels (id, titre, porteur, accroche, question, contexte, attendus, criteres,
    selection_qui, selection_quand, ouverture, echeance, bilan, picto, teinte, nature, equipe, publie, cle, modifie_par)
  values (v_id, p->>'titre', p->>'porteur', p->>'accroche', p->>'question', p->>'contexte',
    array(select jsonb_array_elements_text(coalesce(p->'attendus', '[]'::jsonb))),
    array(select jsonb_array_elements_text(coalesce(p->'criteres', '[]'::jsonb))),
    nullif(p->>'selection_qui', ''), nullif(p->>'selection_quand', ''), (p->>'ouverture')::date, (p->>'echeance')::date,
    nullif(p->>'bilan', ''), coalesce(p->>'picto', 'dialogue'), coalesce(p->>'teinte', '#2f80c2'),
    coalesce(p->>'nature', 'selection'), coalesce(p->>'equipe', 'libre'), false, p_cle, 'porteur');
  return v_id;
end $$;

-- Modifier son appel (jamais sa publication, qui reste à l'équipe).
create function public.eureka_modifier_appel(p_cle uuid, p_id text, p jsonb) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if p_cle is null or p_id is null or p is null then
    raise exception 'Demande incomplète.' using errcode = 'P0001';
  end if;
  update public.eureka_appels set
    titre = p->>'titre', porteur = p->>'porteur', accroche = p->>'accroche', question = p->>'question', contexte = p->>'contexte',
    attendus = array(select jsonb_array_elements_text(coalesce(p->'attendus', '[]'::jsonb))),
    criteres = array(select jsonb_array_elements_text(coalesce(p->'criteres', '[]'::jsonb))),
    selection_qui = nullif(p->>'selection_qui', ''), selection_quand = nullif(p->>'selection_quand', ''),
    ouverture = (p->>'ouverture')::date, echeance = (p->>'echeance')::date, bilan = nullif(p->>'bilan', ''),
    picto = coalesce(p->>'picto', 'dialogue'), teinte = coalesce(p->>'teinte', '#2f80c2'),
    nature = coalesce(p->>'nature', 'selection'), equipe = coalesce(p->>'equipe', 'libre'),
    modifie_le = now(), modifie_par = 'porteur'
  where id = p_id and cle = p_cle;
  return found;
end $$;

-- Tout ce que gère le détenteur d'une clé : ses appels et les idées qu'ils ont reçues, quel que soit leur statut.
create function public.eureka_gerer(p_cle uuid) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'appels', coalesce((
      select jsonb_agg((to_jsonb(a) - 'cle') order by a.echeance)
      from public.eureka_appels a where p_cle is not null and a.cle = p_cle), '[]'::jsonb),
    'idees', coalesce((
      select jsonb_agg((to_jsonb(i) - 'navigateur') || jsonb_build_object(
        'soutiens', (select count(*) from public.eureka_soutiens s where s.idee = i.id)) order by i.cree_le desc)
      from public.eureka_idees i
      where p_cle is not null and i.appel in (select a.id from public.eureka_appels a where a.cle = p_cle)), '[]'::jsonb)
  );
$$;

-- Relire une idée reçue sur son appel : la publier, la corriger, la refuser, indiquer la suite donnée, ou la supprimer.
create function public.eureka_moderer(p_cle uuid, p_idee uuid, p jsonb) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if p_cle is null or p_idee is null or p is null then
    raise exception 'Demande incomplète.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.eureka_idees i join public.eureka_appels a on a.id = i.appel
                 where i.id = p_idee and a.cle = p_cle) then
    return false;
  end if;
  if coalesce((p->>'supprimer')::boolean, false) then
    delete from public.eureka_idees where id = p_idee;
    return true;
  end if;
  update public.eureka_idees set
    titre = p->>'titre', resume = p->>'resume', benefice = nullif(p->>'benefice', ''), hypothese = nullif(p->>'hypothese', ''),
    fonction = p->>'fonction', prenom = nullif(p->>'prenom', ''), equipe = nullif(p->>'equipe', ''),
    suivi = coalesce(p->>'suivi', suivi), justification = nullif(p->>'justification', ''), lien_projet = nullif(p->>'lien_projet', ''),
    statut = coalesce(p->>'statut', statut), motif_refus = nullif(p->>'motif_refus', ''),
    traite_le = now(), traite_par = 'porteur'
  where id = p_idee;
  return true;
end $$;

revoke execute on function public.eureka_creer_appel(uuid, jsonb) from public;
revoke execute on function public.eureka_modifier_appel(uuid, text, jsonb) from public;
revoke execute on function public.eureka_gerer(uuid) from public;
revoke execute on function public.eureka_moderer(uuid, uuid, jsonb) from public;
grant execute on function public.eureka_creer_appel(uuid, jsonb) to anon, authenticated;
grant execute on function public.eureka_modifier_appel(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.eureka_gerer(uuid) to anon, authenticated;
grant execute on function public.eureka_moderer(uuid, uuid, jsonb) to anon, authenticated;
