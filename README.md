# Études & Innovation

Portail des outils de l'équipe Études & Innovation, publié par GitHub Pages depuis la racine de `main`.

- `index.html`, `style.css`, `assets/` : la page portail (charte du design system de Sismo).
- `certinno/` : l'outil CertInno (catalogue des certifications de l'innovation, par expertise), développé à part.
- `eureka/` : l'outil Eurêka (appels à idées), développé à part.
- `promptpedia/` : l'outil Promptpédia (recueil collaboratif de prompts pour les conseillers formation, par thématiques). Recueil de départ dans `promptpedia/prompts.js`, thématiques dans `promptpedia/thematiques.js` ; les propositions du formulaire vont dans la table Supabase `promptpedia_prompts` (statut `en_attente`, puis `valide` ou `refuse` depuis l'espace d'administration) et seules les lignes `valide` s'affichent.
- `horizon/` : l'outil Horizon (avenir des métiers de l'OPCO EP), version simplifiée d'Horizon Métiers : page statique, données publiques extraites du dépôt `horizon-metiers` (millésimes de novembre 2026), sans veille ni historique des mises à jour.

Liens : Sismo (`https://famickael.github.io/sismo/`), EI Studio (`https://famickael.github.io/atelier-smi-innovation/`), Eurêka (`./eureka/`), CertInno (`./certinno/`), Horizon (`./horizon/`), Promptpédia (`./promptpedia/`).

## Compteurs du bandeau

- **Outils** : calculé dans la page (nombre de cartes `.outils > .outil`). Ajouter une carte suffit.
- **Utilisateurs connectés** : présence en temps réel Supabase, sur un canal partagé `etudes-innovation-presence`. Tant que `assets/config.js` est vide, le compteur affiche « – ». Aucune donnée n'est conservée (identifiant aléatoire par onglet).

Pour qu'un outil soit compté, il charge `config.js`, `presence.js` et `vendor/supabase-2.120.1.js` (copies locales, à cause des politiques de sécurité qui n'autorisent que `'self'`), ajoute `https://*.supabase.co wss://*.supabase.co` à `connect-src`, puis appelle :

```js
EIPresence.rejoindre("sismo", function () {}, { cheminVendor: "vendor/" });
```

Noms d'outil reconnus : `portail`, `sismo`, `ei-studio`, `eureka`, `certinno`, `horizon`, `promptpedia`.

## Administration (`admin/`)

Un cadenas discret en bas à droite du portail ouvre `admin/`. La connexion utilise les comptes d'EI Studio (identifiant et mot de passe, Supabase Auth) ; seuls les membres de la table `members` entrent. La session se ferme avec l'onglet.

- **Page du portail** et **Outils** : CMS intégré. `index.html` porte le contenu d'origine ; l'espace admin publie un document JSON dans la table `portail_contenu`, que `assets/contenu.js` applique par-dessus au chargement (texte seulement, liens contrôlés). Un carreau présent dans `index.html` mais inconnu du document reste affiché à la fin : chaque `<li class="outil">` porte donc un `data-outil="identifiant"`.
- **Promptpédia** : tri des propositions de la table `promptpedia_prompts` (valider, corriger, refuser, supprimer).
- **Historique** : les 30 dernières versions remplacées (`portail_contenu_historique`), restaurables comme brouillon.

Le schéma des tables du CMS est dans `admin/base.sql` (base gratuite `ei-studio`, organisation EI Team).
