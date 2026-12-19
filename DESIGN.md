# Règles d'expérience du Portail Innovation Opco EP

Ces règles sont **obligatoires** pour toute page, tout module et toute évolution du portail. La référence complète est le design system « Portail Innovation Opco EP » ; ce fichier en reprend les règles d'expérience pour qu'elles soient sous la main dans le dépôt.

Principe : **on n'ajoute pas d'expérience visuelle nouvelle**. Un besoin se couvre d'abord avec ce qui existe ci-dessous. Si ce n'est pas possible, la nouvelle expérience est demandée au fil « Harmoniser le design du portail et des outils », qui la valide avec le propriétaire, l'inscrit ici et dans le design system, puis la met à disposition de tous les modules. Un module ne crée jamais sa propre variante dans son coin.

## 1. Socle commun

- Feuilles : `assets/charte.css` (jetons, polices, en-tête, boutons, bulles, gestes des fenêtres) et `assets/charte-fiches.css` (cartes, fenêtre, formulaire). Un module ne recopie ni jeton ni règle de la charte.
- Couleurs, polices, rayons et ombres : uniquement les jetons de la charte (`--marine`, `--jaune`, `--rose` pour le focus, `--font-titre`, `--font-texte`, `--rayon-*`, `--ombre-*`).
- Vocabulaire : « module » (pas « outil »), « découverte » (pas « formation »), « badge » (pas « certificat »). Vouvoiement.
- Ton des textes : la signature Opco EP et le vocabulaire ISO 56001, décrits dans `REDACTION.md`, sont obligatoires au même titre que ces règles (page « Écrire » du design system).

## 2. Ouvrir un contenu : une seule fenêtre

Un seul modèle, dans tous les modules et sur toutes les pages (décision du propriétaire, 19 décembre 2026) :

- **Fenêtre centrée sur fond voilé**, une seule à la fois. Largeur 760 px, hauteur limitée à l'écran, coins `--rayon-fenetre`, ombre `--ombre-fenetre`, voile `rgba(17,17,86,.28)`.
- **Tête marine** : surtitre jaune facultatif, titre blanc en Montserrat 1,3 rem, ligne d'informations facultative, **croix ronde de 40 px à droite**. Corps défilant. Pied facultatif avec l'action principale à droite (bouton jaune).
- **Elle sort de l'endroit exact du clic et y retourne** à la fermeture (`assets/fenetre.js` : `Fenetre.ouvrir`, `Fenetre.fermer`) ; au clavier, elle part du centre de l'élément. Jamais d'arrivée par le bas ou par un coin. Sans animation si le visiteur a demandé moins de mouvement.
- **Le carreau qui a ouvert la fenêtre reste cerné de jaune** tant qu'elle est ouverte (classe `cible`, liseré de 3 px). Le liseré ne se met que sur un carreau, jamais sur un bouton.
- Fermeture : croix, touche Échap, clic sur le voile. Le focus revient sur l'élément d'origine. Le focus reste dans la fenêtre tant qu'elle est ouverte.
- Téléphone (640 px et moins) : la même fenêtre monte du bas de l'écran en feuille.
- Un formulaire s'ouvre dans la même fenêtre (même tête, mêmes boutons).

Variantes admises, et seulement celles-ci :

| Variante | Quand | Où |
|---|---|---|
| Fenêtre large (1120 px) | contenu long à parcourir par étapes | page Découverte |
| Fenêtres de Sismo (déplaçables, rangées en bas) | veille dense, comparaison de signaux | Sismo seulement, exception historique |

Interdits : fenêtre déplaçable ou réductible hors Sismo, plusieurs fenêtres à la fois, fenêtre sans voile, tête d'une autre couleur, croix ailleurs qu'en haut à droite, autre animation d'ouverture.

## 3. Boutons et liens

- Jaune plein (`.bouton.principal`) : l'action principale, une seule par écran ou par fenêtre.
- Contour (`.bouton.secondaire`) : action secondaire.
- « Tous les… » : lien texte avec flèche (`.lien-suite`), jamais un bouton. On écrit « Tous les événements », « Toutes les actualités », « Tous les modules ».
- Bouton flottant en bas à droite : réservé à l'action ouverte à tous (« Nos appels à idées » sur la page d'accueil du portail seulement, ni dans les autres pages ni en mode administrateur ; action de contribution dans un module). Deux au plus.

## 4. Cartes et carreaux

- Carte blanche, coins `--rayon` avec le coin inférieur droit plus marqué (`--rayon-fort`), ombre `--ombre-carte`.
- Survol et focus : la carte monte de 3 px et prend l'ombre forte. Rien d'autre.
- Carte ouverte : liseré jaune (voir 2).
- Pépite ou mise en avant : quart d'anneau jaune dans le coin, jamais d'étoile.
- Explication : bulle marine au survol et au focus (`.bulle`), jamais l'infobulle grise du navigateur pour un contenu utile.

## 5. Bandeau

- Portail : bloc marine avec l'ampoule et « portail innovation », menu, recherche, indicateurs en pictogramme et chiffre seuls (détail au survol).
- Module : ampoule du portail à gauche (retour au portail), bloc marine avec le symbole et le nom du module en minuscules, titre de la page, indicateurs en pictogramme et chiffre. Pas de bouton « Portail ».
- Logo d'en-tête : 22 px de haut.

## 6. Mouvements

- Tout part de l'objet cliqué et y revient.
- Entre deux pages du portail : filet jaune sous le bandeau, contenu grisé puis affiché du haut vers le bas.
- Du portail vers un module et retour : le bloc marine glisse, l'ampoule reste.
- Menu Modules ouvert : le bloc marine reste devant le panneau, sur toutes les pages.
- Ampoule du portail : elle s'allume au survol du logo, d'un seul mouvement et sans clignoter, reste allumée au clic et à l'arrivée sur l'accueil tant que le curseur est dessus, puis s'éteint quand il s'en va.
- Chargement au logo : une fois par onglet, jamais au retour d'un module. L'ampoule s'y allume une seule fois, sans clignoter, dans le jaune plein du logo (pas de halo translucide).
- Accueil : derrière le bloc marine, une ligne jaune part vers le fond, comme couchée sur le sol, et trace une ampoule en profondeur pendant qu'on reste sur la page (animation dans le temps, pas au défilement ; demande du propriétaire, 19 décembre 2026). Réservée à l'accueil.
- `prefers-reduced-motion` coupe toutes les animations.

## 7. Accessibilité

- Focus visible rose (`outline: 3px solid var(--rose)`), partout.
- Tout ce qui s'obtient au survol s'obtient au clavier.
- Texte des données inséré avec `textContent`, jamais comme HTML.

## Demander une nouvelle expérience

Décrire au fil d'harmonisation : le besoin, pourquoi l'existant ne suffit pas, où elle servira. Tant qu'elle n'est pas inscrite ici, elle n'est pas mise en ligne.
