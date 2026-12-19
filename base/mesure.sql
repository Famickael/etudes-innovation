-- Mesure d'usage anonyme du portail et de ses modules, et lecture du tableau de bord.
-- Migration « mesure_tableau_de_bord » (base gratuite « ei-studio », organisation EI Team).
-- Aucune donnée personnelle : seulement des compteurs par jour, par page et par élément.
create table public.mesure_jour (
  jour date not null,
  page text not null,
  cle text not null default '',
  vues integer not null default 0,
  visites integer not null default 0,
  primary key (jour, page, cle)
);
alter table public.mesure_jour enable row level security;
revoke all on public.mesure_jour from anon, authenticated;

-- Réglage : la fréquentation est-elle visible par tous, ou par les administrateurs seulement ?
create table public.mesure_reglage (
  id boolean primary key default true check (id),
  frequentation_publique boolean not null default false,
  modifie_le timestamptz,
  modifie_par text
);
insert into public.mesure_reglage (id) values (true);
alter table public.mesure_reglage enable row level security;
create policy mesure_reglage_select on public.mesure_reglage for select to anon, authenticated using (true);
create policy mesure_reglage_update on public.mesure_reglage for update to authenticated
  using ((select public.is_member())) with check ((select public.is_member()));
revoke all on public.mesure_reglage from anon, authenticated;
grant select on public.mesure_reglage to anon, authenticated;
grant update (frequentation_publique, modifie_le, modifie_par) on public.mesure_reglage to authenticated;

-- Une page vue (p_cle vide) ou un élément ouvert (p_cle renseignée, p_page = type d'élément).
-- p_visite : première page de la visite ; p_premiere : première fois que cette page est vue pendant la visite.
create function public.mesure_noter(p_page text, p_cle text default '', p_visite boolean default false, p_premiere boolean default false)
returns void language plpgsql security definer set search_path to '' as $$
declare
  j date := (now() at time zone 'Europe/Paris')::date;
begin
  p_cle := coalesce(p_cle, '');
  if p_page is null or p_page !~ '^[a-z0-9][a-z0-9_-]{0,39}$' or p_page = 'site' then return; end if;
  if p_cle <> '' and p_cle !~ '^[a-z0-9][a-z0-9_.-]{0,79}$' then return; end if;
  -- Garde : pas plus de 1500 lignes nouvelles par jour.
  if not exists (select 1 from public.mesure_jour m where m.jour = j and m.page = p_page and m.cle = p_cle)
     and (select count(*) from public.mesure_jour m where m.jour = j) >= 1500 then
    return;
  end if;
  insert into public.mesure_jour as m (jour, page, cle, vues, visites)
  values (j, p_page, p_cle, 1, case when p_cle = '' and coalesce(p_premiere, false) then 1 else 0 end)
  on conflict (jour, page, cle) do update set vues = m.vues + 1, visites = m.visites + excluded.visites;
  if p_cle = '' then
    insert into public.mesure_jour as m (jour, page, cle, vues, visites)
    values (j, 'site', '', 1, case when coalesce(p_visite, false) then 1 else 0 end)
    on conflict (jour, page, cle) do update set vues = m.vues + 1, visites = m.visites + excluded.visites;
  end if;
end $$;
revoke execute on function public.mesure_noter(text, text, boolean, boolean) from public;
grant execute on function public.mesure_noter(text, text, boolean, boolean) to anon, authenticated;

-- Tout ce dont le tableau de bord a besoin, en un appel. Les chiffres d'activité (comptes seulement)
-- sont ouverts à tous ; la fréquentation suit le réglage ; les éléments à traiter sont réservés aux membres.
create function public.tableau_lire(p_jours integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare
  membre boolean := coalesce(public.is_member(), false);
  ouvert boolean := coalesce((select r.frequentation_publique from public.mesure_reglage r), false);
  j date := (now() at time zone 'Europe/Paris')::date;
  depuis date := j - (least(greatest(coalesce(p_jours, 30), 1), 730) - 1);
begin
  return jsonb_build_object(
    'membre', membre,
    'frequentation_publique', ouvert,
    'aujourdhui', j,
    'depuis', depuis,
    'debut_mesure', (select min(m.jour) from public.mesure_jour m),
    'mesure', case when membre or ouvert then coalesce((
        select jsonb_agg(jsonb_build_array(m.jour, m.page, m.cle, m.vues, m.visites) order by m.jour, m.page, m.cle)
        from public.mesure_jour m where m.jour >= depuis), '[]'::jsonb) end,
    'activite', jsonb_build_object(
      'idees_deposees', (select count(*) from public.eureka_idees),
      'idees_publiees', (select count(*) from public.eureka_idees i where i.statut = 'publiee'),
      'idees_periode', (select count(*) from public.eureka_idees i where (i.cree_le at time zone 'Europe/Paris')::date >= depuis),
      'idees_par_suivi', coalesce((select jsonb_object_agg(x.suivi, x.n) from (
          select i.suivi, count(*) n from public.eureka_idees i where i.statut = 'publiee' group by i.suivi) x), '{}'::jsonb),
      'idees_par_appel', coalesce((select jsonb_object_agg(x.appel, x.n) from (
          select i.appel, count(*) n from public.eureka_idees i where i.statut = 'publiee' group by i.appel) x), '{}'::jsonb),
      'soutiens', (select count(*) from public.eureka_soutiens),
      'prompts_valides', (select count(*) from public.promptpedia_prompts p where p.statut = 'valide'),
      'prompts_proposes', (select count(*) from public.promptpedia_prompts),
      'partages_valides', (select count(*) from public.eclaireurs_partages p where p.statut = 'valide'),
      'partages_proposes', (select count(*) from public.eclaireurs_partages),
      'evenements_proposes', (select count(*) from public.agenda_propositions),
      'evenements_retenus', (select count(*) from public.agenda_propositions a where a.statut = 'retenue')
    ),
    'a_traiter', case when membre then jsonb_build_object(
      'idees', (select count(*) from public.eureka_idees i where i.statut = 'en_attente'),
      'prompts', (select count(*) from public.promptpedia_prompts p where p.statut = 'en_attente'),
      'partages', (select count(*) from public.eclaireurs_partages p where p.statut = 'en_attente'),
      'evenements', (select count(*) from public.agenda_propositions a where a.statut = 'en_attente')
    ) end
  );
end $$;
revoke execute on function public.tableau_lire(integer) from public;
grant execute on function public.tableau_lire(integer) to anon, authenticated;
