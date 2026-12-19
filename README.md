# Études & Innovation

Portail des modules de l'équipe Études & Innovation, publié par GitHub Pages depuis la racine de `main`.

- `index.html`, `style.css`, `assets/` : la page portail (charte du design system « Portail Innovation Opco EP »).
- `certinno/` : l'outil CertInno (catalogue des certificats de l'innovation, par expertise), développé à part.
- `eureka/` : l'outil Eurêka (appels à idées). Les appels sont créés et modifiés par l'équipe en mode administrateur (table Supabase `eureka_appels`, schéma `base/eureka_appels.sql`) ; leur état (à venir, ouvert, clos) se déduit des dates, et l'appel qui se termine le plus tôt vient en premier. Tant qu'aucun appel n'est publié, la page montre les appels d'exemple de `eureka/index.html` (`const APPELS_DEPART`, avec des idées d'exemple étiquetées « Exemple », jamais comptées). L'accueil et le tableau de bord lisent la même table, avec `data/appels.json` et la page en secours. Les idées déposées vont dans la table Supabase `eureka_idees` (statut `en_attente`, puis `publiee` ou `refusee` depuis le mode administrateur) et seules les idées publiées s'affichent, avec leur suivi (Déposée, À l'étude, Retenue, Non retenue, Transformée en projet). Les soutiens vont dans `eureka_soutiens` (une ligne par idée et par navigateur, identifiant aléatoire gardé en `localStorage` sous `eureka-v2`, aucune donnée personnelle). La page lit tout en un appel (`eureka_lire`) et les compteurs du bandeau viennent de la base. Schéma : `base/eureka_idees.sql`.
- `promptpedia/` : l'outil Promptpédia (recueil collaboratif de prompts pour les conseillers formation, par thématiques). Recueil de départ dans `promptpedia/prompts.js`, thématiques dans `promptpedia/thematiques.js` ; les propositions du formulaire vont dans la table Supabase `promptpedia_prompts` (statut `en_attente`, puis `valide` ou `refuse` depuis l'espace d'administration) et seules les lignes `valide` s'affichent.
- `glossaire/` : l'outil Glossaire (les mots de l'innovation, de la formation et de l'OPCO expliqués simplement). Page statique : domaines et termes dans `glossaire/termes.js` (un terme = nom, sigle, domaine, définition, termes liés) ; recherche sans accents, filtre par domaine, alphabet, lien direct vers une définition (`#mot-identifiant`), jeu « Testez-vous » (`glossaire/jeu.js` : cinq mots tirés au sort à relier à cinq définitions, dans la fenêtre commune). Définitions courtes, sans montant ni barème. Logo du carreau : `assets/glossaire.svg`.
- `horizon/` : l'outil Horizon (avenir des métiers d'Opco EP), version simplifiée d'Horizon Métiers : page statique, données publiques extraites du dépôt `horizon-metiers` (millésimes de novembre 2026), sans veille ni historique des mises à jour.
- `studio/` : le module Studio (portefeuille des projets d'innovation). **Studio se modifie ici et nulle part ailleurs** : son code source est dans `studio/source/` (React, TypeScript, Vite), repris le 19/12/2026 de l'ancien dépôt `Famickael/atelier-smi-innovation`, qui n'est plus la référence et ne doit plus être modifié. La page publiée est `studio/index.html`, fichier unique construit : après toute modification de `studio/source/`, lancer `sh outils/construire-studio.sh` (tests, construction, recopie dans `studio/`). Ne jamais modifier `studio/index.html` à la main, même pour un numéro de version de script : le changement serait perdu à la construction suivante.

Liens : Sismo (`https://famickael.github.io/sismo/`), Studio (`./studio/`), Eurêka (`./eureka/`), CertInno (`./certinno/`), Horizon (`./horizon/`), Promptpédia (`./promptpedia/`), Glossaire (`./glossaire/`).

## Compteurs du bandeau

- **Outils** : calculé dans la page (nombre de cartes `.outils > .outil`). Ajouter une carte suffit.
- **Utilisateurs connectés** : présence en temps réel Supabase, sur un canal partagé `etudes-innovation-presence`. Tant que `assets/config.js` est vide, le compteur affiche « – ». Aucune donnée n'est conservée (identifiant aléatoire par onglet).

Pour qu'un outil soit compté, il charge `config.js`, `presence.js` et `vendor/supabase-2.120.1.js` (copies locales, à cause des politiques de sécurité qui n'autorisent que `'self'`), ajoute `https://*.supabase.co wss://*.supabase.co` à `connect-src`, puis appelle :

```js
EIPresence.rejoindre("sismo", function () {}, { cheminVendor: "vendor/" });
```

Noms d'outil reconnus : `portail`, `sismo`, `ei-studio`, `eureka`, `certinno`, `horizon`, `promptpedia`, `glossaire`.

## Mode admin (édition dans les pages)

Il n'y a pas de page d'administration à part. Le lien discret « Accès administrateur », en fin de ligne du pied de page du portail, ouvre une fenêtre de connexion (comptes d'EI Studio, Supabase Auth ; seuls les membres de la table `members` entrent). Une fois connecté, l'admin voit les mêmes pages que tout le monde, avec une barre « Mode administrateur » en haut et des éléments supplémentaires selon la page. La session suit l'admin d'un outil à l'autre (même navigateur) jusqu'à « Se déconnecter ».

- `assets/admin.js` + `assets/admin.css` : module commun (`EIAdmin`) : connexion, barre, fenêtres. Un outil s'y branche avec `EIAdmin.surSession(function (session, client) { … })` et ajoute ses boutons avec `EIAdmin.action("Libellé", fonction)`. Il suffit de charger `../assets/config.js` puis `../assets/admin.js`.
- **Portail** (`assets/portail-edition.js`, chargé seulement pour un admin) : « Modifier la page » rend les textes modifiables sur place (présentation, repères, pied de page, nom et sous-titre des carreaux) et ajoute à chaque carreau l'ordre et ses réglages (lien, affichage, cadenas, logo, infobulle). « Enregistrer et publier » écrit un document JSON dans la table `portail_contenu`, que `assets/contenu.js` applique par-dessus `index.html` pour tous les visiteurs (texte seulement, liens contrôlés). « Historique » recharge une des 30 dernières versions ou revient à la page d'origine.
- Un carreau présent dans `index.html` mais inconnu du document publié reste affiché à la fin : chaque `<li class="outil">` porte donc un `data-outil="identifiant"`.
- **Promptpédia** (`promptpedia/admin.js`) : un panneau « Propositions des utilisateurs » s'ajoute en haut du recueil pour valider, corriger, refuser ou supprimer les lignes de `promptpedia_prompts`.
- **Eurêka, sans compte** : le lien « Créer mon appel à idées » ouvre le même formulaire à tout collègue. Son appel est enregistré non publié, l'équipe le valide en un clic (« Valider et publier »), puis il le modifie et relit lui-même les idées reçues grâce à une clé de gestion aléatoire gardée dans son navigateur (`eureka-gestion`) et dans son lien de gestion (`#gerer=…`). Schéma et fonctions : `base/eureka_gestion.sql`. Chaque appel précise sa nature (avec sélection, ou contribution à un projet sans sélection) et la participation (seul, seul ou en équipe, en équipe).
- **Eurêka** (`eureka/admin.js`) : un panneau « Appels à idées » et le bouton « Créer un appel à idées » servent à créer, modifier, publier ou retirer un appel (les chefs de projet passent par l'équipe Études & Innovation) ; un panneau « Idées reçues » s'ajoute en haut de la page pour publier, corriger, refuser ou supprimer les lignes de `eureka_idees`, et renseigner le suivi de chaque idée (avec une phrase d'explication si elle n'est pas retenue, et le lien vers la fiche Studio si elle devient un projet).
- **CertInno, Horizon** : la barre admin s'affiche ; pas encore d'élément à administrer (leurs données sont dans les pages).

Le schéma des tables du portail est dans `base/portail_contenu.sql` (base gratuite `ei-studio`, organisation EI Team).

## Charte commune

Le portail et les outils du dépôt partagent une seule charte, tirée du design system « Portail Innovation Opco EP » :

- `assets/charte.css` : le socle. Polices (Montserrat et Roboto, servies depuis `assets/fonts/`), jetons, base, en-tête et marque, indicateurs, bulle, boutons, lien de retour au portail. Chaque page la charge avant sa propre feuille.
- `assets/charte-fiches.css` : grille de cartes, fenêtre de détail et formulaire des pages de fiches (Eurêka, CertInno, Horizon). À charger après le socle.

Règles :

- Ne pas recopier un jeton ni une règle de la charte dans un outil. Ce qui est propre à un outil reste dans sa page ou dans sa feuille.
- Le logo d'un outil est un motif au trait jaune dans une boîte de 40 × 22, suivi du nom en minuscules, dans le bloc marine de l'en-tête. Il mène à l'accueil de l'outil.
- Chaque outil porte le lien « Portail » (`.lien-portail`) à droite de son en-tête.
- Les indicateurs du bandeau montrent un picto et une valeur ; le libellé écrit n'apparaît que sur le portail.
- Une couleur nouvelle passe d'abord par un jeton du design system.

## Vocabulaire à l'écran (décision du 18/12/2026)

- On écrit « module » (du portail), jamais « outil ».
- On n'écrit pas « formation » pour ce que propose le portail (PlatfOrm est le LMS interne) : on parle de « découverte ». La page est `decouverte/` ; `formation/` ne fait que renvoyer vers elle.
- On écrit « badge », pas « certificat ».
- Menu du bandeau et rubriques du pied de page : Démarche, Découverte, Actualités, Agenda, Modules (`modules/` présente tous les modules de la même façon). Ils sont recopiés dans chaque page du portail.

## Logo et animations du portail (18/12/2026)

- Logo du portail : une ampoule au trait (`favicon.svg`, `assets/symbole.svg`, `assets/symbole-trait.svg` en marine). Au lancement, le logo d'Opco EP (`assets/opco-ep.png`, fourni par le propriétaire) s'efface, son carré jaune vient au centre et devient l'ampoule (`.chargement` dans chaque page, animation dans `style.css`). L'animation joue une fois par onglet, pas à l'actualisation (`assets/amorce.js`).
- Bandeau stable d'une page à l'autre : polices incluses dans `assets/polices.css` (pages du portail seulement, `font-src data:` dans leur politique de sécurité) et largeurs du bandeau relevées puis réservées à la page suivante (sessionStorage `ei-portail-bandeau`, variables `--l-*` posées par `assets/amorce.js`). Le grisé attend que la page, les polices et les données soient prêtes, puis révèle le contenu du haut vers le bas.
- Menu : la pilule marine glisse d'une rubrique à l'autre au clic (`.menu-pilule`, `assets/site.js`). Les compteurs du bandeau reprennent leurs dernières valeurs connues (sessionStorage `ei-portail-compteurs`) pour que le bandeau ne bouge pas d'une page à l'autre.
- Actualités : champ facultatif `image` (chemin dans le dépôt) dans `data/actualites.json`, avec `imageLogo: true` pour un logo sur fond blanc ; cinq actualités à l'accueil.
- D'une page du portail à l'autre : fondu sortant, filet jaune, fondu entrant et éléments grisés (classes `transit`, `arrive`, `squelette` posées par `assets/amorce.js` et `assets/site.js`).
- Du portail vers un module : le bloc marine glisse à droite et prend le logo et le nom du module (classe `ouverture`). Le module reprend le mouvement avec `assets/arrivee.js` (à charger dans l'en-tête de chaque module) et les règles `.arrivee` de `assets/charte.css`.
- Menu « Modules » : au survol, panneau pleine largeur des étapes et de leurs modules, construit par `assets/site.js`.

## Accueil et découvertes (18 décembre 2026)

- Lancement : environ 4,9 s, une fois par onglet. Le logo s'efface, le carré jaune se déplace, s'arrondit, reçoit un culot puis se creuse pour devenir l'ampoule.
- `data/appels.json` : les derniers appels à idées affichés à l'accueil. Ils sont recopiés de la liste `APPELS` de `eureka/index.html` : mettre les deux à jour ensemble.
- « Notre méthode » à l'accueil : sur grand écran, les étapes défilent de gauche à droite avec deux flèches.
- `data/decouvertes.json` : les trois découvertes (séquences, activités, vidéos, phrase de fin). Activités de type `choix` (une bonne réponse) ou `associer` (ranger chaque phrase dans une famille). L'avancement est gardé dans le navigateur (`ei-portail-formation`). Le champ `platform`, vide pour l'instant, reçoit l'adresse https de PlatfOrm : un bouton « J'ouvre PlatfOrm » apparaît alors en fin de découverte. Les cartes de l'accueil et de la page Découverte (titre, résumé, `data-total`) sont écrites dans les pages : les tenir à jour avec ce fichier.
- Les vidéos sont des liens YouTube ouverts dans un nouvel onglet (aucune vidéo intégrée).

## Agenda : proposer un événement (19 décembre 2026)

- Bouton « Je propose un événement » sur la page Agenda : `agenda/propositions.js` envoie la proposition dans la table `agenda_propositions` (`base/agenda_propositions.sql`). Un visiteur dépose sans pouvoir relire ; rien n'est affiché sur le site.
- En mode administrateur, `agenda/admin.js` ajoute le panneau « Événements proposés » (retenir, refuser, supprimer). Retenir ne publie rien : l'agenda affiché reste `data/agenda.json`.

## Tableau de bord de l'innovation (19 décembre 2026)

- Page `tableau-de-bord/` (pictogramme à droite des indicateurs du bandeau, sur les pages du portail seulement). Grandes catégories cliquables : Fréquentation, Pages vues, Modules, Actualités, Agenda, Idées, Projets, Ressources, et « À traiter » pour les administrateurs.
- Mesure d'usage anonyme : `assets/mesure.js`, chargé par les pages du portail et par les modules du dépôt. Chaque page ajoute 1 à un compteur du jour (table `mesure_jour`, fonction `mesure_noter`). Aucun cookie, aucun identifiant ; une visite est un onglet ouvert (repère en `sessionStorage`). Rien n'est compté pour un administrateur connecté ni si le navigateur demande à ne pas être suivi.
- Compter l'ouverture d'un élément : attribut `data-mesure="type:identifiant"` sur le lien, ou `EIMesure.noter("type", "identifiant")`.
- Accès : les chiffres d'activité (idées, appels, projets, articles, rendez-vous, ressources) sont visibles de tous. La fréquentation n'est rendue par la base (`tableau_lire`) qu'aux administrateurs, sauf si le réglage `mesure_reglage.frequentation_publique` l'ouvre à tous (bouton dans la barre administrateur de la page).
- Base : `base/mesure.sql` (migration `mesure_tableau_de_bord`, projet gratuit ei-studio). Sismo étant hébergé à part, seules ses ouvertures depuis le portail sont comptées.
- Limites connues : pas d'inscription en ligne aux rendez-vous (donc pas de nombre d'inscrits) ; un compteur anonyme peut être gonflé par quelqu'un qui recharge la page.
- Retours du 19/12 (PR suivante) : les visiteurs voient une ligne de cinq catégories (Actualités, Agenda, Idées, Projets, Ressources) ; les administrateurs en voient une seconde (Fréquentation, Pages vues, Modules, Consultations, À traiter). Le choix de la période n'apparaît que dans ces catégories de mesure. Bouton « Baromètre de l'innovation » : fenêtre alimentée par `data/barometre.json` (`"publie": false` tant que l'enquête interne n'a pas eu lieu ; renseigner `periode`, `repondants` et la `part` en % de chaque réponse, puis passer `publie` à `true`).
- Éléments comptés dans les modules : `prompt` et `copie` (Promptpédia), `pratique` (Éclaireurs), `appel` (Eurêka), `badge` (CertInno), `metier` (Horizon), `recherche` (portail, Glossaire), `barometre`. Toute nouvelle fonctionnalité d'un module est à signaler au fil d'administration pour décider d'une mesure.
- Le bouton flottant « Nos appels à idées » ne s'affiche que sur l'accueil, et pas en mode administrateur.
- 19/12, 16h40 : la mesure `sequence` n'est plus envoyée (Mickaël n'a pas besoin du détail par séquence) ; le tableau de bord affiche les découvertes ouvertes (`decouverte`) et terminées (`decouverte-finie`).
