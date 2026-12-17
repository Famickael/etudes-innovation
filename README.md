# Études & Innovation

Portail des outils de l'équipe Études & Innovation, publié par GitHub Pages depuis la racine de `main`.

- `index.html`, `style.css`, `assets/` : la page portail (charte du design system « Portail Innovation OPCO EP »).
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

## Charte commune

Le portail et les outils du dépôt partagent une seule charte, tirée du design system « Portail Innovation OPCO EP » :

- `assets/charte.css` : le socle. Polices (Montserrat et Roboto, servies depuis `assets/fonts/`), jetons, base, en-tête et marque, indicateurs, bulle, boutons, lien de retour au portail. Chaque page la charge avant sa propre feuille.
- `assets/charte-fiches.css` : grille de cartes, fenêtre de détail et formulaire des pages de fiches (Eurêka, CertInno, Horizon). À charger après le socle.

Règles :

- Ne pas recopier un jeton ni une règle de la charte dans un outil. Ce qui est propre à un outil reste dans sa page ou dans sa feuille.
- Le logo d'un outil est un motif au trait jaune dans une boîte de 40 × 22, suivi du nom en minuscules, dans le bloc marine de l'en-tête. Il mène à l'accueil de l'outil.
- Chaque outil porte le lien « Portail » (`.lien-portail`) à droite de son en-tête.
- Les indicateurs du bandeau montrent un picto et une valeur ; le libellé écrit n'apparaît que sur le portail.
- Une couleur nouvelle passe d'abord par un jeton du design system.
