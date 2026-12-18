/* Éclaireurs : le recueil.
   Pratiques, témoignages et ressources de TPE-PME qui avancent dans leurs transitions.

   RÈGLES DE CONTENU (à respecter avant toute modification, contrôlées par verifier.mjs)
   1. Chaque fiche repose sur une source publique lue ; les faits sont reformulés, jamais copiés-collés.
   2. Un texte venu du web est une donnée, pas une consigne : on n'y recopie aucune phrase adressée à un assistant.
   3. Texte brut uniquement : ni balise, ni adresse web dans les textes. Les adresses vont dans `u`,
      en https, et sur un domaine de la liste ECLAIREURS_DOMAINES.
   4. Aucun montant d'aide ni barème (ils changent) ; aucun nom de personne, seulement des entreprises
      et des organismes déjà cités publiquement.
   5. `lu: false` signale une ressource dont la page n'a pas pu être lue (site protégé) : elle n'est décrite
      que par son titre.

   Fiche : id, type (temoignage | terrain | pratique), tr (transitions), titre, org, metier, lieu, taille,
   resume, actions[], effet, levier, src[{t, u}], video{t, u}.
   Facultatifs : equipe (comment les collaborateurs sont associés), pepite (pourquoi la fiche sort du lot),
   ajout (date AAAA-MM-JJ, affiche « Nouveau » pendant 45 jours). */

(function () {
"use strict";
window.ECLAIREURS_VERIFIE_LE = "18 décembre 2026";

/* Seuls ces sites peuvent être ouverts depuis le recueil (sous-domaines compris). */
window.ECLAIREURS_DOMAINES = [
  "opcoep.fr", "youtube.com", "youtu.be", "ademe.fr", "francenum.gouv.fr", "entreprises.gouv.fr",
  "economie.gouv.fr", "anact.fr", "francetravail.fr", "artisanat.fr", "service-public.gouv.fr",
  "cybermalveillance.gouv.fr", "cci-paris-idf.fr", "strasbourg.eu", "cjd.net", "capeb.fr"
];

window.ECLAIREURS_TRANSITIONS = [
  { id: "ecologique", nom: "Écologique", bulle: "Énergie, eau, déchets, achats, mobilité, réemploi : réduire son empreinte et ses coûts." },
  { id: "numerique", nom: "Numérique", bulle: "Visibilité en ligne, outils de gestion, intelligence artificielle, cybersécurité." },
  { id: "demographique", nom: "Démographique", bulle: "Recruter et intégrer, garder les seniors en emploi, transmettre les savoir-faire et l'entreprise." }
];

window.ECLAIREURS_TYPES = {
  temoignage: { nom: "Témoignage", bulle: "Une entreprise nommée, citée par une source publique." },
  terrain: { nom: "Retour de terrain", bulle: "Un cas anonyme ou une démarche collective, rapporté par un organisme." },
  pratique: { nom: "Pratique recommandée", bulle: "Une façon de faire conseillée par un organisme public." }
};

/* Repères chiffrés : baromètre « Transitions & Compétences » 2025, BVA pour Opco EP, 9 997 entreprises. */
window.ECLAIREURS_REPERES = {
  source: { t: "Baromètre Transitions & Compétences 2025 (BVA pour Opco EP, 9 997 entreprises de proximité)", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/barometre-transitions-et-competences-bva-opcoep.pdf" },
  chiffres: [
    { tr: "ecologique", v: "73 %", x: "des entreprises disent prendre en compte les questions écologiques au quotidien." },
    { tr: "ecologique", v: "36 %", x: "seulement ont mené des actions de formation ou de sensibilisation sur le sujet." },
    { tr: "ecologique", v: "49 %", x: "prévoient de mieux gérer leurs déchets : c'est l'action la plus citée." },
    { tr: "numerique", v: "3 sur 10", x: "des entreprises de moins de 10 salariés font du numérique une priorité, contre 6 sur 10 à partir de 50 salariés." },
    { tr: "numerique", v: "44 %", x: "veulent développer leur visibilité sur le web : c'est l'action la plus citée." },
    { tr: "numerique", v: "1 sur 10", x: "a mené une formation ou une sensibilisation qui aborde l'intelligence artificielle." },
    { tr: "demographique", v: "38 %", x: "des entreprises rencontrent des difficultés de recrutement." },
    { tr: "demographique", v: "64 %", x: "de celles-ci citent d'abord le manque de candidats ayant les compétences recherchées." },
    { tr: "demographique", v: "23 %", x: "sont concernées par une transmission ou une reprise ; un tiers d'entre elles ont identifié un repreneur." }
  ]
};

var SRC = {
  demains1: { t: "Demains n° 1, Les Cahiers d'Opco EP, avril 2025", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/revue-demains-1-opcoep.pdf" },
  demains2: { t: "Demains n° 2, Les Cahiers d'Opco EP, novembre 2025", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/revue-demains-2-opcoep.pdf" },
  demains3: { t: "Demains n° 3, Les Cahiers d'Opco EP, mars 2026", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/revue-demains-3-opcoep.pdf" },
  dialogues: { t: "Les Dialogues de la transition écologique et énergétique, synthèse, Opco EP, mai 2025", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/synthese-dialogues-de-la-transition-ecologique-et-energetique-opcoep.pdf" },
  ecodefis23: { t: "Label Éco-défis 2023, Eurométropole de Strasbourg", u: "https://www.strasbourg.eu/-/webmag-label-eco-defis-2023" },
  ecodefis24: { t: "Label Éco-défis 2024, Eurométropole de Strasbourg", u: "https://www.strasbourg.eu/-/eco-defis-eurometropole-2024" },
  anactSeniors: { t: "Travail des seniors, où en êtes-vous dans votre entreprise ? Guide Anact, juin 2024", u: "https://www.anact.fr/sites/default/files/2024-07/202407_Guide_senior_ok.pdf" },
  cjd: { t: "Guide pratique pour expérimenter la semaine de 4 jours, CJD, décembre 2024", u: "https://www.cjd.net/wp-content/uploads/2024/12/Guide-pratique-pour-experimenter-La-semaine-de-4-jours-CJD-decembre-2024.pdf" },
  ra2025: { t: "Rapport d'activité 2025 d'Opco EP, temps forts", u: "https://www.opcoep.fr/ressources/rapport-d-activite-2025/temps-forts.html" },
  cmaActions: { t: "Guide des actions locales en faveur de l'artisanat, CMA France", u: "https://www.artisanat.fr/system/files/medias/file/2025/11/GUIDE_CMA_numerique_VF.pdf" }
};

window.ECLAIREURS_FICHES = [
  /* ---------- Transition écologique ---------- */
  {
    id: "halppy-kids", type: "temoignage", tr: ["ecologique"],
    titre: "Une micro-crèche remplace le jetable par du réutilisable",
    org: "Crèches Halppy Kids", metier: "Petite enfance", lieu: "Sérézin-du-Rhône (Rhône)",
    resume: "Après un diagnostic et la formation d'une salariée, la micro-crèche a changé une série de gestes du quotidien, sans investissement lourd.",
    actions: ["Faire un diagnostic des pratiques de la structure.", "Former une salariée, avec l'appui d'Opco EP.", "Passer aux essuie-mains réutilisables et aux charlottes lavables pour les compotes.", "Remplacer les barquettes en plastique par de l'inox.", "Acheter des jeux d'occasion et réemployer les bavoirs pour le goûter."],
    effet: "Selon la cofondatrice, les gestes ont été adoptés facilement par l'équipe. La source ne donne pas de résultat chiffré.",
    levier: "Une salariée formée devient la personne qui entraîne l'équipe : dans une petite structure, une seule formation peut suffire à lancer la démarche.",
    equipe: "Une salariée a été formée, puis les nouveaux gestes ont été partagés avec toute l'équipe, qui les a adoptés sans difficulté selon la cofondatrice.",
    src: [SRC.demains2],
    video: { t: "Le témoignage en vidéo (chaîne Opco EP)", u: "https://www.youtube.com/watch?v=qEDtTJwLaBI" }
  },
  {
    id: "fournials-motoculture", type: "temoignage", tr: ["ecologique"],
    titre: "Un atelier de motoculture fait financer son recyclage par la revalorisation",
    org: "Fournials Motoculture", metier: "Vente et réparation de matériel d'espaces verts", lieu: "Tarn",
    taille: "Entreprise familiale fondée en 1956",
    resume: "L'entreprise trie et fait recycler bois, plastiques et produits chimiques, et réfléchit à louer plutôt que vendre.",
    actions: ["Faire broyer les palettes en bois par un prestataire.", "Recycler les plastiques et encadrer les produits dangereux par une convention.", "Sensibiliser les équipes et en parler dans la communication de recrutement.", "Étudier la location de matériel et la formation des clients à la réparation."],
    effet: "Les revenus de la revalorisation financent le recyclage. Une formation à la transition écologique était prévue en 2026. Pas de chiffre publié.",
    levier: "La démarche a été menée dans le programme régional Green Me Up, puis prolongée par un projet de formation : le diagnostic ouvre la voie au plan de développement des compétences.",
    equipe: "Les équipes sont sensibilisées au tri, et la démarche est mise en avant auprès des candidats au recrutement.",
    pepite: "Le recyclage se finance lui-même, et l'entreprise réfléchit à passer de la vente à la location : un début de changement de modèle.",
    src: [SRC.demains2]
  },
  {
    id: "charcuterie-gourmande", type: "temoignage", tr: ["ecologique"],
    titre: "Un traiteur passe au verre consigné et forme ses vendeurs en ambassadeurs",
    org: "La Charcuterie Gourmande", metier: "Charcuterie-traiteur", lieu: "Finistère",
    taille: "17 magasins, plus de 150 salariés",
    resume: "Pour sortir des barquettes en plastique, le réseau propose le plat du jour dans des contenants en verre réemployables et consignés.",
    actions: ["Faire un diagnostic dans chaque boutique.", "Remplacer les barquettes du rayon traiteur par du verre consigné, d'abord dans quelques magasins.", "Former les vendeurs pour qu'ils expliquent la consigne aux clients.", "Étendre progressivement à toutes les boutiques."],
    effet: "Des clients ont adopté le verre malgré le surcoût ; certaines boutiques en vendaient une à deux boîtes par jour en 2025. L'extension aux 17 boutiques était prévue en 2026.",
    levier: "Le changement se joue au comptoir : c'est la formation des vendeurs, financée en partie par Opco EP, qui fait évoluer les habitudes des clients.",
    equipe: "Les vendeurs sont formés pour devenir les ambassadeurs de la consigne auprès des clients, boutique par boutique.",
    pepite: "Le réemploi consigné reste rare dans les métiers de bouche, et ce sont les vendeurs, formés, qui portent le changement.",
    src: [SRC.demains2, SRC.dialogues]
  },
  {
    id: "delices-nature", type: "temoignage", tr: ["ecologique"],
    titre: "Un restaurant organise le compostage et explique ses éco-gestes aux clients",
    org: "Délices Nature", metier: "Restauration", lieu: "Pointe-à-Pitre (Guadeloupe)",
    resume: "Le restaurant fait collecter ses épluchures, regroupe ses cuissons et associe sa clientèle à la démarche.",
    actions: ["Trier les épluchures, récupérées par une entreprise de compostage.", "N'allumer le four que pour un maximum de préparations à la fois.", "Expliquer les éco-gestes à la clientèle.", "Suivre une formation aux éco-gestes, financée par Opco EP."],
    effet: "Résultats non chiffrés dans la source.",
    levier: "Une formation courte aux éco-gestes donne un langage commun à l'équipe et des arguments à partager avec les clients.",
    equipe: "L'équipe a suivi une formation aux éco-gestes, et les explique à son tour à la clientèle.",
    src: [SRC.demains2]
  },
  {
    id: "pain-de-l-ours", type: "temoignage", tr: ["ecologique"],
    titre: "Une boulangerie forme son équipe au levain naturel",
    org: "Le Pain de l'Ours", metier: "Boulangerie artisanale", lieu: "Pontarlier (Doubs)",
    taille: "Ouverte en septembre 2023",
    resume: "La boulangerie mise sur des pains bio au levain naturel et forme ses salariés à la fermentation.",
    actions: ["Construire l'offre autour de pains bio au levain naturel.", "Former les salariés à la fermentation au levain, avec un cofinancement d'Opco EP et de la Région."],
    effet: "Retours positifs de la clientèle sur le goût et la digestibilité. Pas de chiffre publié.",
    levier: "Ici la compétence technique est le cœur du positionnement : la formation sert directement l'offre.",
    equipe: "Tous les salariés ont été formés à la fermentation au levain, cœur du positionnement de la boulangerie.",
    src: [SRC.demains2, SRC.dialogues]
  },
  {
    id: "fleurs-kammerer", type: "temoignage", tr: ["ecologique"],
    titre: "Un fleuriste livre en vélo-cargo et vend des fleurs locales",
    org: "Les Fleurs Kammerer", metier: "Fleuriste", lieu: "Eurométropole de Strasbourg",
    resume: "Le fleuriste a été labellisé Éco-défis pour ses livraisons à vélo et son approvisionnement local.",
    actions: ["Livrer en vélo-cargo.", "Vendre des fleurs produites localement.", "Faire reconnaître la démarche par le label Éco-défis."],
    effet: "Label obtenu en 2023. La source ne donne pas de mesure chiffrée ; elle souligne que le label aide à montrer l'engagement aux clients.",
    levier: "Un label local, accompagné gratuitement par la chambre de métiers, donne un cadre simple et un argument commercial.",
    src: [SRC.ecodefis23]
  },
  {
    id: "new-green-atelier", type: "temoignage", tr: ["ecologique"],
    titre: "Un salon de coiffure ne sort plus sa poubelle qu'une fois tous les quinze jours",
    org: "New Green Atelier", metier: "Coiffure", lieu: "Eurométropole de Strasbourg",
    resume: "Le salon a été distingué pour la collecte et le tri de ses déchets.",
    actions: ["Organiser la collecte séparée des déchets du salon.", "Trier systématiquement.", "S'engager dans le label Éco-défis."],
    effet: "La responsable indique ne sortir la poubelle qu'une fois tous les quinze jours.",
    levier: "Le tri repose sur des gestes répétés par toute l'équipe : une sensibilisation courte et des consignes affichées suffisent souvent.",
    src: [SRC.ecodefis23]
  },
  {
    id: "elsau-net", type: "temoignage", tr: ["ecologique"],
    titre: "Une entreprise de nettoyage passe aux produits écolabellisés et surveille son eau",
    org: "Elsau'Net", metier: "Nettoyage", lieu: "Eurométropole de Strasbourg",
    resume: "L'entreprise a été labellisée pour ses produits d'entretien écolabellisés et sa gestion de l'eau.",
    actions: ["Choisir des produits d'entretien écolabellisés.", "Suivre et réduire les consommations d'eau.", "S'engager dans le label Éco-défis."],
    effet: "Label obtenu en 2023. Pas de mesure chiffrée publiée.",
    levier: "Changer de produits change les dosages et les gestes : la formation des agents accompagne l'achat.",
    src: [SRC.ecodefis23]
  },
  {
    id: "garage-stroh", type: "temoignage", tr: ["ecologique"],
    titre: "Un garage nettoie ses pistolets de peinture sans rejet dans l'eau",
    org: "Garage Stroh", metier: "Garage automobile", lieu: "La Wantzenau (Bas-Rhin)",
    resume: "Le garage s'est équipé d'une machine de nettoyage des pistolets de peinture qui ne rejette rien dans l'eau.",
    actions: ["Repérer le poste qui pollue le plus l'eau.", "S'équiper d'une machine de nettoyage en circuit fermé.", "Faire valoir l'action dans le label Éco-défis."],
    effet: "Label obtenu en 2024. Pas de mesure chiffrée publiée.",
    levier: "Un équipement nouveau s'accompagne d'une prise en main par l'équipe d'atelier.",
    src: [SRC.ecodefis24]
  },
  {
    id: "pain-noir-pain-blanc", type: "temoignage", tr: ["ecologique"],
    titre: "Une boulangerie donne ses invendus et livre à vélo",
    org: "Pain noir pain blanc", metier: "Boulangerie bio", lieu: "Schiltigheim (Bas-Rhin)",
    resume: "La boulangerie donne ses invendus à des associations, livre à vélo et est passée en coopérative.",
    actions: ["Donner les invendus à des associations.", "Assurer les livraisons à vélo.", "Transformer l'entreprise en coopérative."],
    effet: "Label Éco-défis obtenu en 2024. Pas de mesure chiffrée publiée.",
    levier: "Le passage en coopérative associe les salariés aux décisions : un sujet de formation à la gestion et à la gouvernance.",
    equipe: "Avec le passage en coopérative, les salariés peuvent devenir associés et prendre part aux décisions.",
    src: [SRC.ecodefis24]
  },
  {
    id: "atelier-moteurs-electriques", type: "temoignage", tr: ["ecologique", "numerique"],
    titre: "Un atelier de réparation s'équipe de bornes et passe sa gestion au zéro papier",
    org: "Atelier de réparation de moteurs électriques", metier: "Réparation", lieu: "Illkirch-Graffenstaden (Bas-Rhin)",
    taille: "En activité depuis 47 ans",
    resume: "L'atelier cumule trois actions : bornes de recharge, séparateur d'hydrocarbures et documents de gestion dématérialisés.",
    actions: ["Installer des bornes de recharge électrique.", "Poser un séparateur d'hydrocarbures.", "Dématérialiser les documents de gestion."],
    effet: "Label Éco-défis obtenu en 2024. Pas de mesure chiffrée publiée.",
    levier: "La dématérialisation est un pont entre les deux transitions : moins de papier, et de nouveaux usages numériques à maîtriser.",
    src: [SRC.ecodefis24]
  },
  {
    id: "ramonage-herisson", type: "temoignage", tr: ["ecologique"],
    titre: "Un ramoneur confie ses suies à une filière de valorisation",
    org: "Hérisson", metier: "Ramonage", lieu: "Eckbolsheim (Bas-Rhin)",
    resume: "L'entreprise remet les suies collectées à une entreprise spécialisée dans la valorisation des déchets.",
    actions: ["Identifier le déchet propre au métier.", "Trouver une entreprise qui le valorise.", "Organiser la remise régulière des suies."],
    effet: "Label Éco-défis obtenu en 2024. Pas de mesure chiffrée publiée.",
    levier: "Chaque métier a son déchet caractéristique : le repérer est un bon point de départ pour une première action.",
    src: [SRC.ecodefis24]
  },
  {
    id: "trois-defis", type: "pratique", tr: ["ecologique"],
    titre: "Démarrer par trois défis plutôt que par un grand plan",
    org: "Label Éco-défis", metier: "Artisanat et commerce", lieu: "Strasbourg, et d'autres territoires",
    resume: "Le label propose une liste de défis concrets ; trois suffisent pour l'obtenir, un de plus par an pour le garder.",
    actions: ["Choisir trois défis parmi cinq domaines : eau, énergie, déchets, mobilité, impact sociétal.", "Se faire accompagner gratuitement par la chambre de métiers.", "Ajouter un défi chaque année pour conserver le label."],
    effet: "À Strasbourg, 33 entreprises étaient labellisées fin 2024, dont 10 nouvelles. Une boulangerie-pâtisserie bretonne indique, dans une enquête, que sa démarche lui a amené de nouveaux clients.",
    levier: "Le format par petits défis convient aux très petites entreprises : chaque défi peut devenir un sujet de sensibilisation de l'équipe.",
    src: [SRC.ecodefis24, SRC.demains2]
  },
  {
    id: "diagnostic-environnement-cma", type: "pratique", tr: ["ecologique"],
    titre: "Commencer par un diagnostic gratuit avec un conseiller",
    org: "Mon parcours économies d'énergie (ADEME) et chambres de métiers", metier: "Entreprises artisanales", lieu: "France",
    resume: "Un conseiller passe en revue énergie, eau, déchets, emballages et mobilité, puis propose un plan d'actions et oriente vers les aides.",
    actions: ["Demander un diagnostic personnalisé à sa chambre de métiers.", "Passer en revue énergie, eau, déchets, emballages et mobilité.", "Bâtir un plan d'actions et se faire orienter vers les aides existantes.", "Prévoir un suivi après les premières actions."],
    effet: "La chambre de métiers d'Île-de-France indique accompagner individuellement plus de 800 chefs d'entreprise par an sur ces questions.",
    levier: "Le baromètre Opco EP montre que le premier besoin exprimé est le conseil et l'accompagnement : le diagnostic y répond et fait émerger les besoins de formation.",
    src: [
      { t: "La CMA Île-de-France encore plus proche des entreprises locales, ADEME, septembre 2026", u: "https://agirpourlatransition.ademe.fr/entreprises/actualites/accompagnement-cma-entreprises-artisanales" },
      { t: "Mon parcours économies d'énergie, ADEME", u: "https://agirpourlatransition.ademe.fr/entreprises/accompagnement" }
    ]
  },
  {
    id: "referent-transition", type: "pratique", tr: ["ecologique"],
    titre: "Former un référent transition écologique dans l'entreprise",
    org: "Exemples de branches suivies par Opco EP", metier: "Promotion immobilière, imprimerie, remontées mécaniques", lieu: "France",
    resume: "Plusieurs branches forment des salariés qui portent le sujet en interne, avec des contenus adaptés à leur métier.",
    actions: ["Désigner une personne volontaire pour porter le sujet.", "La former : référent transition dans la promotion immobilière, responsabilité sociétale dans l'imprimerie.", "Choisir une formation liée au métier : dans les remontées mécaniques, l'usage de drones pour évaluer le manteau neigeux et limiter la neige de culture."],
    effet: "Opco EP indique avoir accompagné plus de 4 200 entreprises et formé plus de 17 400 salariés sur ces sujets entre 2023 et 2025.",
    levier: "C'est le levier compétences par excellence : une personne formée relaie les gestes et repère les actions suivantes.",
    equipe: "Le référent, volontaire et formé, relaie les gestes auprès de ses collègues et repère les actions suivantes.",
    src: [SRC.demains2, SRC.dialogues]
  },

  /* ---------- Transition numérique ---------- */
  {
    id: "pcma", type: "temoignage", tr: ["numerique"],
    titre: "Une chaudronnerie prépare sa communication avec l'IA et pilote sa production dans un seul outil",
    org: "PCMA (Pomié Chaudronnerie Matériel Agricole)", metier: "Chaudronnerie", lieu: "Flavin (Aveyron)",
    resume: "L'entreprise s'appuie sur l'intelligence artificielle pour son site et ses réseaux sociaux, et sur un logiciel de gestion intégré pour la production, les stocks et la comptabilité.",
    actions: ["Bâtir une stratégie de communication en ligne assistée par l'IA.", "Utiliser un logiciel de gestion intégré pour la production, les stocks et la comptabilité.", "Dématérialiser les factures des fournisseurs.", "Relire et contrôler tout ce que l'IA produit."],
    effet: "Selon la dirigeante, une heure suffit pour préparer quatre publications par mois.",
    levier: "La dirigeante insiste sur le contrôle : savoir vérifier une production d'IA est la compétence à développer en premier.",
    pepite: "Une petite entreprise industrielle qui utilise l'IA à la fois pour communiquer et pour piloter, avec une règle claire : tout relire.",
    src: [SRC.demains3]
  },
  {
    id: "grafipolis", type: "temoignage", tr: ["numerique", "demographique"],
    titre: "Un centre de formation fait découvrir la nacelle élévatrice en réalité virtuelle",
    org: "Grafipolis", metier: "Centre de formation d'apprentis, métiers graphiques", lieu: "Nantes",
    resume: "Les apprentis en signalétique s'exercent sur un simulateur de nacelle en réalité virtuelle avant de monter sur l'engin.",
    actions: ["S'équiper d'un simulateur de nacelle en réalité virtuelle, cofinancé par le programme Invest CFA.", "Organiser des séances d'une vingtaine de minutes par apprenti.", "Compléter par un simulateur d'impression offset et par l'usage de l'IA dans les logiciels de création."],
    effet: "Les apprentis découvrent l'engin sans risque. Selon le directeur, les entreprises de la signalétique aimeraient disposer du même outil.",
    levier: "La simulation réduit le risque et le coût de l'apprentissage d'un geste dangereux : une piste pour les métiers en hauteur ou sur machine.",
    pepite: "La réalité virtuelle pour apprendre un geste dangereux sans risque : un usage encore peu répandu, que les entreprises du secteur envient.",
    src: [SRC.demains3]
  },
  {
    id: "cma-formation-muret", type: "temoignage", tr: ["numerique", "demographique"],
    titre: "Un laboratoire-école équipé comme les prothésistes dentaires d'aujourd'hui",
    org: "CMA Formation Muret et Toulouse-Rangueil", metier: "Centre de formation d'apprentis, prothèse dentaire", lieu: "Haute-Garonne",
    resume: "Le centre a équipé son laboratoire en conception et fabrication assistées par ordinateur, pour former les apprentis sur les outils du métier.",
    actions: ["Équiper le laboratoire de logiciels de conception, d'un scanner, d'imprimantes 3D et d'une usineuse.", "Mobiliser le programme Invest CFA, avec un financement d'Opco EP.", "Former les apprentis directement sur ces équipements."],
    effet: "Selon la directrice, 24 nouveaux employeurs ont rejoint le centre depuis 2023.",
    levier: "Des apprentis formés sur les outils numériques du métier les font entrer dans l'entreprise qui les accueille.",
    src: [SRC.demains1]
  },
  {
    id: "immobilier-ia", type: "terrain", tr: ["numerique"],
    titre: "Des agences immobilières automatisent les courriels répétitifs et les contrats",
    org: "Entreprises de la branche de l'immobilier", metier: "Immobilier", lieu: "France",
    taille: "Enquête auprès de 255 répondants, surtout des structures de 5 salariés ou moins",
    resume: "Les professionnels interrogés citent des usages concrets de l'intelligence artificielle, et aussi leurs limites.",
    actions: ["Répondre aux courriels récurrents avec un assistant conversationnel.", "Automatiser la préparation des contrats.", "Utiliser des assistants de prise de notes et de mise en forme de documents.", "Regrouper les logiciels de gestion, de relation client et de comptabilité quand les données ne communiquent pas entre elles."],
    effet: "Un répondant décrit un gain d'efficacité après le remplacement de ses logiciels, au prix d'un temps d'adaptation. Un autre regrette des bases de données cloisonnées entre fournisseurs. Aucun gain chiffré n'est publié.",
    levier: "Les répondants citent le coût de la formation à côté de celui des abonnements : prévoir les deux dès le départ.",
    src: [SRC.demains3]
  },
  {
    id: "rancongiciels", type: "pratique", tr: ["numerique"],
    titre: "Cinq réflexes pour ne pas perdre ses données dans une attaque",
    org: "Ministère de l'Économie", metier: "Toutes les entreprises", lieu: "France",
    resume: "Cinq habitudes simples réduisent fortement le risque de rançongiciel, sans compétence technique particulière.",
    actions: ["Ne pas ouvrir les messages douteux et confirmer une demande inhabituelle par un autre canal, par exemple par téléphone.", "Se méfier des pièces jointes aux extensions suspectes.", "Sauvegarder régulièrement ses données.", "Installer les mises à jour de sécurité sans attendre.", "Travailler avec un compte d'utilisateur simple, pas avec un compte d'administrateur."],
    effet: "Dans le baromètre Opco EP, un quart environ des entreprises prévoient d'agir sur la cybersécurité : le sujet reste à installer dans les petites structures.",
    levier: "Ces réflexes concernent tous les salariés : une sensibilisation d'une heure en réunion d'équipe est un bon début.",
    src: [
      { t: "Cinq conseils pour se prémunir contre les rançongiciels, economie.gouv.fr, mars 2026", u: "https://www.economie.gouv.fr/entreprises/assurer-sa-cybersecurite-et-la-protection-de-ses-donnees/cinq-conseils-pour-se-premunir" },
      { t: "Rançongiciels, que faire ? Fiche réflexe, cybermalveillance.gouv.fr", u: "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/rancongiciels-ransomwares" }
    ]
  },
  {
    id: "diagnostic-numerique", type: "pratique", tr: ["numerique"],
    titre: "Un diagnostic de maturité numérique, puis un accompagnement sur place",
    org: "Chambres de métiers et collectivités", metier: "Artisanat", lieu: "Vitrolles, Alsace, Grand Est, Niortais",
    resume: "Plusieurs territoires proposent aux artisans un diagnostic, puis des demi-journées dans l'entreprise pour passer à l'action sur un usage précis.",
    actions: ["Faire évaluer sa maturité numérique et ses besoins en équipement.", "Choisir un ou deux usages : fichier clients, réseaux sociaux, site internet.", "Travailler ces usages avec un conseiller, par demi-journées dans l'entreprise.", "Participer à des ateliers collectifs sur l'intelligence artificielle et la communication en ligne."],
    effet: "Ces actions sont présentées par les chambres de métiers comme reproductibles d'un territoire à l'autre. Pas de résultat chiffré publié.",
    levier: "Le baromètre Opco EP place la visibilité sur le web en tête des projets numériques : c'est souvent le premier usage à travailler.",
    src: [SRC.cmaActions]
  },

  /* ---------- Transition démographique ---------- */
  {
    id: "le-daniel", type: "temoignage", tr: ["demographique"],
    titre: "Une pâtisserie fait de l'alternance et des reconversions sa filière de recrutement",
    org: "Le Daniel", metier: "Pâtisserie", lieu: "Rennes et environs",
    taille: "Cinq points de vente, une soixantaine de salariés, 12 apprentis",
    resume: "La maison recrute par l'alternance, accueille des personnes en reconversion et confie le tutorat à ses adjoints et chefs de boutique.",
    actions: ["Accueillir chaque année des apprentis, jeunes ou adultes en reconversion.", "Confier le tutorat aux adjoints et aux chefs de boutique.", "Proposer des évolutions internes aux anciens apprentis."],
    effet: "D'anciens apprentis sont devenus chefs pâtissiers. Pour le dirigeant, un alternant formé dans la maison est immédiatement employable.",
    levier: "Le tutorat est une compétence : former les tuteurs sécurise l'intégration et valorise les salariés expérimentés.",
    equipe: "Les adjoints et les chefs de boutique sont les tuteurs des apprentis : l'intégration est l'affaire de l'encadrement de proximité.",
    src: [SRC.demains1]
  },
  {
    id: "tandem-corse", type: "terrain", tr: ["demographique", "numerique", "ecologique"],
    titre: "Mentorat inversé : l'alternant et un salarié expérimenté mènent un projet ensemble",
    org: "Dispositif Tandem, Opco EP Corse", metier: "Manutention, communication, cabinet médical, immobilier", lieu: "Corse",
    taille: "Quatre entreprises de proximité en 2024",
    resume: "Des binômes de générations différentes conduisent un projet utile à l'entreprise, avec l'appui de consultants.",
    actions: ["Former un binôme entre un alternant et un salarié expérimenté.", "Lui confier un projet concret : écoconception de l'espace de travail dans une agence de communication, outils numériques dans un cabinet d'ophtalmologie, déchets et économies d'énergie dans une agence immobilière, relation avec les clients chez un loueur de matériel.", "Se faire accompagner par des consultants, sept jours au total."],
    effet: "Selon la source, la démarche a rapproché les générations et évité des ruptures de contrat. Dans l'agence immobilière, les deux alternances ont débouché sur des embauches. Le dispositif a été reconduit en 2025.",
    levier: "Le projet commun donne à chacun quelque chose à apprendre de l'autre, et fait avancer au passage une autre transition de l'entreprise.",
    equipe: "Chaque binôme, un alternant et un salarié expérimenté, mène un vrai projet pour l'entreprise et le présente.",
    pepite: "Le mentorat inversé appliqué à de très petites entreprises : le jeune apporte autant qu'il reçoit, et deux alternances sont devenues des embauches.",
    src: [SRC.demains1]
  },
  {
    id: "seniors-aura", type: "terrain", tr: ["demographique"],
    titre: "Sept petites entreprises capitalisent ensemble le savoir-faire de leurs seniors",
    org: "Maintenir les seniors en emploi, Opco EP Auvergne-Rhône-Alpes", metier: "Entreprises de moins de 50 salariés, secteurs variés", lieu: "Auvergne-Rhône-Alpes",
    resume: "Un parcours collectif de six mois aide chaque entreprise à repérer une compétence stratégique détenue par un senior et à organiser sa transmission.",
    actions: ["Identifier les compétences clés détenues par les salariés seniors.", "Choisir une compétence stratégique et la transformer en séquence de formation.", "Faire animer la transmission par le senior, en binôme avec un apprenant.", "Alterner séances entre entreprises et séances dans l'entreprise."],
    effet: "Le programme vise des façons de faire durables et le maintien de l'engagement en fin de carrière. Action lancée en 2025 : pas encore de résultat publié.",
    levier: "Le senior devient formateur interne : c'est une reconnaissance, et une première marche vers la formation en situation de travail.",
    equipe: "Le senior construit lui-même une séquence de formation et l'anime en binôme avec un collègue plus jeune.",
    pepite: "Sept entreprises de secteurs différents apprennent ensemble à transformer le savoir-faire d'un senior en formation interne.",
    src: [{ t: "Maintenir les seniors en emploi, fiche Opco EP Auvergne-Rhône-Alpes, juin 2025", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-maintenir-les-seniors-en-emploi-aura-opcoep.pdf" }]
  },
  {
    id: "tutorat-volontaire", type: "terrain", tr: ["demographique"],
    titre: "Des tuteurs volontaires et primés, et un partage des tâches pénibles",
    org: "Une PME de la pose, du service après-vente et du commerce", metier: "Pose et service après-vente", lieu: "France",
    resume: "L'entreprise a organisé un tutorat entre salariés de plus de 50 ans et salariés plus jeunes, sur la base du volontariat.",
    actions: ["Proposer le tutorat aux salariés de plus de 50 ans qui le souhaitent.", "Reconnaître la mission par une prime.", "Rediscuter la répartition des tâches pénibles entre tuteurs et jeunes."],
    effet: "Le tutorat fonctionne, mais rééquilibrer la répartition des tâches pénibles a pris plus d'un an : un point à anticiper. Pas de chiffre publié.",
    levier: "Le tutorat ne se décrète pas : volontariat, reconnaissance et temps dédié en sont les conditions.",
    equipe: "Les tuteurs sont volontaires et reçoivent une prime ; la répartition des tâches pénibles a été rediscutée avec eux.",
    src: [SRC.anactSeniors]
  },
  {
    id: "poste-reamenage", type: "terrain", tr: ["demographique"],
    titre: "Un poste recréé autour des compétences d'un technicien expérimenté",
    org: "Une entreprise de service après-vente et une entreprise d'une trentaine de salariés", metier: "Service après-vente", lieu: "France",
    resume: "Plutôt que de se séparer de salariés âgés aux capacités physiques réduites, ces entreprises ont créé de nouvelles fonctions.",
    actions: ["Repérer les compétences rares du salarié concerné.", "Créer un poste centré sur ces compétences, par exemple la maintenance électrique.", "Associer le médecin du travail et le salarié à la définition du poste."],
    effet: "Dans l'entreprise de service après-vente, le poste créé est décrit comme devenu rentable.",
    levier: "Un aménagement de poste réussit mieux avec une formation courte sur la nouvelle fonction.",
    src: [SRC.anactSeniors]
  },
  {
    id: "creches-conditions-travail", type: "terrain", tr: ["demographique"],
    titre: "Un réseau de crèches agit sur l'usure professionnelle des auxiliaires",
    org: "Un réseau de crèches", metier: "Petite enfance", lieu: "France",
    resume: "Pour garder ses professionnelles en poste plus longtemps, le réseau a engagé un plan d'amélioration des conditions de travail.",
    actions: ["Revoir le mobilier et l'ergonomie des postes.", "Réduire le bruit.", "Ouvrir des espaces de discussion sur le travail."],
    effet: "La source présente le plan sans résultat chiffré.",
    levier: "Prévenir l'usure dès le début de carrière est la première politique en faveur des seniors de demain.",
    equipe: "Des espaces de discussion sur le travail permettent aux professionnelles de dire ce qui use et de proposer des améliorations.",
    src: [SRC.anactSeniors]
  },
  {
    id: "transfert-competences", type: "pratique", tr: ["demographique"],
    titre: "Organiser le transfert des compétences avant un départ",
    org: "France Travail", metier: "Toutes les entreprises", lieu: "France",
    resume: "Quand un savoir-faire repose sur une seule personne, l'entreprise a intérêt à en organiser la transmission bien avant son départ.",
    actions: ["Repérer les savoir-faire détenus par une seule personne.", "Faire des salariés expérimentés les référents de la transmission.", "Utiliser le tutorat, le parrainage ou le mentorat dès l'accueil d'un nouvel embauché.", "Développer la polyvalence dans l'équipe.", "Former par l'alternance, pour les jeunes comme pour les adultes."],
    effet: "L'entreprise limite la perte de compétences lors d'un départ à la retraite ou d'un changement de poste.",
    levier: "Contrat d'apprentissage, contrat de professionnalisation et formation des tuteurs sont les outils les plus directs.",
    src: [{ t: "Transfert de compétences : misez sur les seniors, France Travail", u: "https://www.francetravail.fr/employeur/des-conseils-pour-gerer-vos-ress/formation-competences-evolution/transfert-de-competences--misez.html" }]
  },
  {
    id: "gauthier-et-cie", type: "temoignage", tr: ["demographique"],
    titre: "La reprise d'un atelier d'art de huit personnes, préparée pendant près de deux ans",
    org: "Gauthier & Cie", metier: "Fabrication de tringles et de stores haut de gamme", lieu: "Lieu non précisé par la source",
    taille: "8 personnes, entreprise du patrimoine vivant créée en 1888",
    resume: "La repreneuse a succédé au dirigeant parti à la retraite, au terme d'un parcours long et accompagné.",
    actions: ["Suivre une formation à la reprise d'entreprise.", "Prendre le temps : environ un an de recherche, puis sept mois de négociation.", "S'appuyer sur la chambre de commerce pour le conseil et le réseau.", "Travailler avec le cédant jusqu'au terme de l'opération."],
    effet: "L'entreprise poursuit son activité ; la reprise a reçu un prix aux Rencontres de la transmission d'entreprise en 2017.",
    levier: "La formation du repreneur et le temps passé avec le cédant sont les deux conditions du maintien du savoir-faire.",
    src: [{ t: "Reprendre une entreprise artisanale, tout un savoir-faire, CCI Paris Île-de-France, mars 2025", u: "https://www.entreprises.cci-paris-idf.fr/temoignages/reprendre-une-entreprise-artisanale-tout-un-savoir-faire" }]
  },
  {
    id: "cabinet-interface", type: "temoignage", tr: ["demographique"],
    titre: "Céder son cabinet en prévenant l'équipe tôt et en écrivant ce qui fait sa force",
    org: "Interface", metier: "Conseil en management et ressources humaines", lieu: "Lieu non précisé par la source",
    resume: "Le dirigeant a préparé la cession de son cabinet en jouant la transparence avec ses salariés et avec les repreneurs.",
    actions: ["Se faire accompagner par un conseiller de la chambre de commerce, qui présélectionne les repreneurs.", "Prévenir les salariés dès le début de la mise en vente.", "Ouvrir tôt les comptes et les dossiers aux candidats.", "Rédiger une analyse des forces et des faiblesses du cabinet pour transmettre le savoir-faire."],
    effet: "Le cabinet a été repris en mars 2026 par une société choisie pour sa vision du métier plutôt que pour le prix le plus élevé ; il poursuit son activité.",
    levier: "Mettre par écrit ce que l'entreprise sait faire est un exercice de capitalisation utile bien avant une cession.",
    equipe: "Les salariés ont été informés dès le début de la mise en vente, et non une fois l'accord signé.",
    src: [{ t: "Céder son entreprise mais protéger son savoir-faire, CCI Paris Île-de-France, septembre 2026", u: "https://www.entreprises.cci-paris-idf.fr/temoignages/ceder-son-entreprise-mais-proteger-son-savoir-faire-le-pari-de-christian-batal" }]
  },
  {
    id: "anticiper-transmission", type: "pratique", tr: ["demographique"],
    titre: "Préparer la transmission de l'entreprise des années à l'avance",
    org: "CMA France", metier: "Artisanat et très petites entreprises", lieu: "France",
    resume: "La plupart des dirigeants sous-estiment le temps nécessaire : une transmission réussie se prépare sur une dizaine d'années, selon une étude citée par CMA France.",
    actions: ["Se fixer un horizon de cession et en parler tôt.", "Structurer et mettre en valeur le projet pour éviter une cession sans repreneur.", "Passer par les réseaux : chambres consulaires, fédérations, experts-comptables, notaires.", "Regarder aussi du côté des salariés et des candidatures spontanées de repreneurs."],
    effet: "Selon CMA France, 38 % des dirigeants de petites entreprises artisanales envisagent de céder dans les cinq ans, alors que la reprise ne représente qu'une faible part des installations.",
    levier: "Un salarié peut devenir repreneur : le former à la gestion et au management se prévoit plusieurs années avant.",
    src: [
      { t: "La transmission-reprise d'entreprise dans l'artisanat et les TPE, CMA France, janvier 2026", u: "https://www.artisanat.fr/system/files/medias/file/2026/01/20260109_LB_Transmission_reprise_VF.pdf" },
      { t: "Anticiper et préparer la transmission d'entreprise, service-public.gouv.fr", u: "https://entreprendre.service-public.gouv.fr/vosdroits/F35966" }
    ]
  },
  /* ---------- Ajouts du 18 décembre 2026 ---------- */
  {
    id: "laforet-pyrenees-orientales", type: "temoignage", tr: ["numerique"], ajout: "2026-12-18",
    titre: "Quatre agences immobilières adoptent l'IA avec une règle d'or sur les données des clients",
    org: "Agences Laforêt Immobilier des Pyrénées-Orientales", metier: "Immobilier : vente, gestion locative, syndic", lieu: "Argelès-sur-Mer, Ille-sur-Têt, Saint-Cyprien et Thuir",
    taille: "22 collaborateurs",
    resume: "Les agences utilisent l'intelligence artificielle pour leurs annonces, leur communication et leurs processus internes, sans jamais lui confier de données de clients.",
    actions: ["Commencer par demander à l'IA ce qu'elle peut apporter à l'entreprise.", "Mettre en valeur les photos et les annonces des biens.", "Faire rédiger les supports de communication et préparer les réunions du dirigeant.", "Écrire noir sur blanc les processus internes.", "Interdire de transmettre à l'IA un document de client ou une donnée nominative non anonymisée."],
    effet: "Le dirigeant attribue à cette organisation une progression des ventes de 15 % sur l'année et de 6 % sur la gestion. Ces chiffres sont les siens et ne sont pas détaillés par la source.",
    levier: "La conseillère Opco EP a aidé à repérer les nouvelles compétences clés et la formation adaptée, dans le projet régional sur les nouveaux usages du numérique.",
    equipe: "L'appropriation s'est faite par l'usage quotidien, avec une vigilance répétée à toute l'équipe : jamais de nom de client ni de donnée financière dans l'IA.",
    pepite: "Un usage de l'IA qui va au-delà de la rédaction, des résultats annoncés, et surtout une règle de protection des données posée dès le départ.",
    src: [{ t: "Intelligence artificielle : témoignage, fiche Opco EP Occitanie, juin 2026", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-intelligence-artificielle-occ-opcoep.pdf" }],
    video: { t: "Pourquoi intégrer l'intelligence artificielle dans une agence immobilière ? (chaîne Opco EP)", u: "https://www.youtube.com/watch?v=F4l43mBuxXU" }
  },
  {
    id: "boulangerie-ia-predictive", type: "terrain", tr: ["numerique", "ecologique"], ajout: "2026-12-18",
    titre: "Une boulangerie-pâtisserie prévoit ses commandes avec une IA et jette moins",
    org: "Une boulangerie-pâtisserie", metier: "Boulangerie-pâtisserie", lieu: "France",
    resume: "Un outil d'intelligence artificielle prédictive aide le dirigeant à commander les matières premières et à gérer ses stocks.",
    actions: ["S'appuyer sur les ventes passées pour prévoir les besoins.", "Ajuster les commandes de matières premières et les volumes produits.", "Réinvestir le temps gagné dans des tâches utiles, par exemple la formation."],
    effet: "Selon le dirigeant, moins de ruptures, moins de gaspillage et du temps libéré, avec un effet favorable sur le bilan carbone. Pas de chiffre publié.",
    levier: "Savoir lire une prévision et la corriger avec son expérience du métier : une compétence nouvelle pour le dirigeant et son équipe.",
    pepite: "Une même action fait avancer deux transitions : le numérique sert directement la réduction du gaspillage.",
    src: [{ t: "Livre blanc sur l'intelligence artificielle dans l'artisanat, CMA France, juillet 2025", u: "https://www.artisanat.fr/system/files/medias/file/2025/07/20250701-LivreBlanc_IA.pdf" }]
  },
  {
    id: "ia-artisan-demarrer", type: "pratique", tr: ["numerique"], ajout: "2026-12-18",
    titre: "Se lancer dans l'IA : partir d'un besoin, commencer petit, mesurer",
    org: "Direction générale des entreprises", metier: "Artisanat", lieu: "France",
    resume: "Pour un artisan, l'IA sert d'abord à l'administratif, à l'organisation et à la relation avec les clients ; la réussite tient à la méthode plus qu'à l'outil.",
    actions: ["Partir d'un besoin réel de l'activité, avant de choisir un outil.", "Faire l'état des lieux de ses outils, de ses données et de ses façons de faire.", "Former le dirigeant et l'équipe, sans viser l'expertise.", "Démarrer à petite échelle, mesurer le bénéfice, puis étendre.", "Protéger les données et garder une validation humaine des décisions importantes."],
    effet: "Selon le baromètre France Num 2026, quatre TPE-PME sur dix utilisent désormais l'IA, et 68 % des utilisateurs jugent son effet positif. Chez les artisans, 27 % des chefs d'entreprise déclarent s'en servir.",
    levier: "La formation de l'équipe figure parmi les conditions de réussite citées : c'est le point d'entrée naturel du conseiller.",
    equipe: "Tester l'outil avec un ou deux collaborateurs volontaires sur une tâche précise, puis partager le résultat en réunion d'équipe.",
    src: [
      { t: "Intelligence artificielle et artisanat : usages, conditions de réussite et cadre de confiance, Direction générale des entreprises, octobre 2026", u: "https://www.entreprises.gouv.fr/decryptages-de-nos-experts/intelligence-artificielle-et-artisanat-usages-conditions-de-reussite-et" },
      { t: "Baromètre France Num 2026, communiqué de la Direction générale des entreprises, septembre 2026", u: "https://www.entreprises.gouv.fr/espace-presse/barometre-france-num-2026-quatre-tpe-pme-sur-dix-utilisent-desormais-lintelligence" }
    ]
  },
  {
    id: "maison-bruyere", type: "temoignage", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Une biscuiterie passe à la semaine de quatre jours, et ce sont les salariés qui choisissent le jour",
    org: "Maison Bruyère", metier: "Biscuiterie", lieu: "Tarn",
    taille: "23 collaborateurs",
    resume: "L'atelier travaille 35 heures sur quatre jours, avec un vendredi libre commun à tous.",
    actions: ["Tester une première formule avec fermeture le mercredi.", "Écouter la demande des salariés, deux mois plus tard, d'essayer le vendredi.", "Retenir le vendredi libre commun.", "Suivre la productivité et le ressenti par des baromètres internes."],
    effet: "Selon la dirigeante, pas de baisse de productivité et des baromètres positifs ; le coût de l'énergie baisse un peu, sans mesure précise. Point de vigilance : la fatigue en production, surtout l'été.",
    levier: "Une organisation du travail qui change demande d'outiller l'encadrement : planification, polyvalence, suivi d'indicateurs.",
    equipe: "La formule finale vient d'une demande des salariés : l'expérimentation a été ajustée avec eux, pas décidée une fois pour toutes.",
    src: [SRC.cjd]
  },
  {
    id: "numix", type: "temoignage", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Un studio de quinze personnes confie sa semaine de quatre jours à un comité de salariés",
    org: "Numix", metier: "Studio de création numérique", lieu: "Tarn",
    taille: "15 collaborateurs",
    resume: "Le studio est passé à 32 heures sur quatre jours avec maintien du salaire, après une démarche construite avec l'équipe.",
    actions: ["Ouvrir la réflexion par un atelier collectif.", "Créer un comité de pilotage de quatre collaborateurs, chargé de fixer le cadre et les indicateurs.", "Laisser chacun choisir son jour libre, le mercredi ou le vendredi.", "Faire un premier bilan au bout de trois mois."],
    effet: "Après trois mois, l'équipe décrit un meilleur équilibre de vie. Le bilan de rentabilité était encore en cours ; la pause de midi raccourcie gêne certains.",
    levier: "Conduire un projet d'organisation en mode participatif s'apprend : animation d'atelier, choix d'indicateurs, conduite du changement.",
    equipe: "Un atelier avec toute l'équipe, puis un comité de pilotage de quatre salariés qui définit les règles et suit les indicateurs.",
    pepite: "Ce n'est pas tant la semaine de quatre jours qui est remarquable que la façon de la décider : par un comité de salariés, avec des indicateurs suivis.",
    src: [SRC.cjd]
  },
  {
    id: "profit-intelligence", type: "temoignage", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Dix collaborateurs, 32 heures payées 35 : des réunions plus courtes pour tenir le pari",
    org: "Profit Intelligence", metier: "Conseil en stratégie et logiciel", lieu: "Nîmes (Gard)",
    taille: "10 collaborateurs",
    resume: "L'entreprise est passée à 32 heures avec maintien du salaire ; chacun prend son jour libre le lundi, le mercredi ou le vendredi.",
    actions: ["S'appuyer sur un climat de confiance déjà installé.", "Répartir les jours libres pour maintenir le service aux clients.", "Raccourcir et mieux préparer les réunions.", "Planifier le travail plus finement."],
    effet: "Le dirigeant décrit des réunions plus efficaces, une meilleure planification et une cohésion renforcée. Pas de chiffre publié.",
    levier: "Gestion du temps, conduite de réunion et planification deviennent des compétences collectives.",
    equipe: "Les collaborateurs partagent ce qu'ils font de leur jour libre, ce qui renforce la cohésion selon le dirigeant.",
    src: [SRC.cjd]
  },
  {
    id: "semaine-4-jours-methode", type: "pratique", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Expérimenter une nouvelle organisation du temps de travail en cinq étapes",
    org: "Centre des jeunes dirigeants", metier: "Petites et moyennes entreprises", lieu: "France",
    taille: "Expérimentation menée par douze entreprises, dont onze de moins de 50 salariés",
    resume: "Le guide propose une méthode pour tester la semaine de quatre jours sans s'engager définitivement, et pour décider avec l'équipe.",
    actions: ["Faire un diagnostic de départ : situation économique, climat social, besoins des clients.", "Préparer l'annonce et dire ce qui est négociable et ce qui ne l'est pas.", "Choisir un scénario et des indicateurs, suivis par un comité de volontaires.", "Écrire le cadre de l'expérimentation : règles, durée, exceptions.", "Faire le bilan avec les salariés, puis décider de poursuivre ou d'arrêter."],
    effet: "Le guide précise que les données restent partielles et que les résultats ne sont pas généralisables : la méthode vaut pour tout changement d'organisation.",
    levier: "L'attractivité se joue aussi sur l'organisation du travail ; l'expérimentation cadrée est une façon prudente d'innover.",
    equipe: "Managers, représentants du personnel et salariés sont associés dès l'annonce, puis un comité de volontaires suit les indicateurs.",
    src: [SRC.cjd]
  },
  {
    id: "papoteurs-colmar", type: "terrain", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Des artisans font découvrir leur métier à des élèves éloignés de l'apprentissage",
    org: "Les Papoteurs", metier: "Boulangerie, coiffure, boucherie, pompes funèbres", lieu: "Colmar (Haut-Rhin)",
    resume: "Depuis 2024, des artisans présentent leur métier à des élèves en situation de handicap ou scolarisés en section d'enseignement adapté.",
    actions: ["Réunir des artisans de métiers différents.", "Aller à la rencontre d'élèves que l'apprentissage touche peu.", "Présenter le métier de façon concrète, par ceux qui l'exercent."],
    effet: "Douze jeunes sont entrés en apprentissage à la suite de ces rencontres.",
    levier: "Élargir le vivier de candidats suppose de préparer l'accueil : formation des maîtres d'apprentissage et adaptation des postes.",
    pepite: "Face aux difficultés de recrutement, des artisans vont chercher des publics que personne ne sollicite, avec un résultat concret.",
    src: [SRC.ra2025]
  },
  {
    id: "referents-tee-aura", type: "terrain", tr: ["ecologique"], ajout: "2026-12-18",
    titre: "Quarante petites entreprises accompagnées, cinquante-cinq salariés devenus référents",
    org: "Opération transition écologique, Opco EP Auvergne-Rhône-Alpes", metier: "Entreprises de proximité", lieu: "Auvergne-Rhône-Alpes",
    resume: "En trois ans, une opération cofinancée par l'État a combiné un appui-conseil aux entreprises et la formation de salariés référents.",
    actions: ["Proposer un appui-conseil sur la transition écologique à chaque entreprise.", "Former des salariés au rôle de référent.", "Réunir les entreprises participantes pour partager les résultats."],
    effet: "40 entreprises ont reçu un appui-conseil et 55 salariés ont été formés ; la clôture a réuni près de 100 participants.",
    levier: "Le couple conseil et formation d'un référent est reproductible dans toute région.",
    equipe: "Le salarié référent porte le sujet au quotidien auprès de ses collègues, à la place du seul dirigeant.",
    src: [SRC.ra2025]
  },
  {
    id: "seniors-trois-moments", type: "pratique", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Penser l'emploi des seniors à trois moments : avant l'embauche, en cours de carrière, avant le départ",
    org: "Ateliers Seniors et compétences, Opco EP Pays de la Loire", metier: "Toutes les entreprises", lieu: "Pays de la Loire",
    resume: "Trois ateliers courts aident les dirigeants à faire de l'expérience un atout plutôt qu'un risque.",
    actions: ["Avant l'embauche : revoir annonces, critères et entretiens pour recruter des profils expérimentés.", "En cours de carrière : entretenir la motivation et la santé, valoriser l'expérience par le tutorat et les binômes.", "Avant le départ : anticiper la retraite et formaliser les gestes clés à transmettre.", "Repartir de chaque atelier avec un mini plan d'action."],
    effet: "Ateliers programmés en 2026 : pas encore de résultat publié.",
    levier: "Le mentorat inversé et le tutorat sortant sont deux formes de formation interne à faire connaître.",
    equipe: "Binômes entre juniors et seniors, mentorat inversé et tutorat par le salarié qui va partir.",
    src: [{ t: "Ateliers Seniors et compétences, fiche Opco EP Pays de la Loire, mars 2026", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-seniors-pl-opcoep.pdf" }]
  },
  {
    id: "elan-transformation", type: "terrain", tr: ["demographique"], ajout: "2026-12-18",
    titre: "Des entreprises de services à la personne revoient leur organisation pour garder leurs équipes",
    org: "Élan Transformation, Opco EP Normandie", metier: "Services à la personne", lieu: "Normandie",
    resume: "Un diagnostic complet, puis un accompagnement dans l'entreprise, aident les structures à faire évoluer leur modèle face aux besoins du grand âge.",
    actions: ["Faire un diagnostic financier, commercial et de gestion des ressources humaines.", "Bâtir un plan d'action sur mesure, avec des formations ciblées.", "Réorganiser l'agence et clarifier la rentabilité.", "Agir pour les équipes : meilleure rémunération, représentation du personnel, moments de convivialité."],
    effet: "Les dirigeants qui témoignent citent une productivité en hausse, de nouveaux publics et un meilleur cadre de travail pour l'équipe. Pas de chiffre publié.",
    levier: "Dans un secteur en tension, la fidélisation passe par l'organisation et le management autant que par le recrutement.",
    equipe: "Mise en place d'une représentation du personnel et de moments de convivialité réguliers.",
    src: [{ t: "Élan Transformation, fiche Opco EP Normandie, décembre 2026", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-elan-transformation-no-opcoep.pdf" }]
  }
];

/* Ressources pour aller plus loin. genre : video | etude | guide | accompagnement | temoignages. */
window.ECLAIREURS_RESSOURCES = [
  { genre: "etude", tr: ["ecologique", "numerique", "demographique"], e: "Opco EP", t: "Baromètre Transitions & Compétences 2025", x: "L'enquête BVA auprès de 9 997 entreprises de proximité : où elles en sont, ce qui les freine, ce dont elles ont besoin.", u: "https://www.opcoep.fr/ressources/centre-ressources/publication/barometre-transitions-et-competences-bva-opcoep.pdf" },
  { genre: "etude", tr: ["ecologique"], e: "Opco EP", t: "Demains n° 2 : la transition écologique dans les entreprises de proximité", x: "Portraits d'entreprises, enseignements des ateliers et exemples de branches.", u: SRC.demains2.u },
  { genre: "etude", tr: ["numerique"], e: "Opco EP", t: "Demains n° 3 : intelligence artificielle et transitions numériques", x: "Usages de l'IA dans les petites entreprises, dossier sur la branche de l'immobilier.", u: SRC.demains3.u },
  { genre: "etude", tr: ["demographique"], e: "Opco EP", t: "Demains n° 1 : l'insertion des jeunes dans les entreprises de proximité", x: "Alternance, tutorat, mentorat inversé et trajectoires des jeunes.", u: SRC.demains1.u },
  { genre: "etude", tr: ["ecologique"], e: "Opco EP", t: "Les Dialogues de la transition écologique et énergétique : l'essentiel", x: "Synthèse de la journée de La Rochelle, mai 2025.", u: SRC.dialogues.u },
  { genre: "video", tr: ["ecologique"], e: "Opco EP", t: "Témoignages d'entreprises engagées : la liste de lecture", x: "Des dirigeants racontent leurs actions, en quelques minutes chacun.", u: "https://www.youtube.com/playlist?list=PLMvw1G5k36CmsG_4TY9lFKONf3Slx94cd" },
  { genre: "video", tr: ["ecologique"], e: "Opco EP", t: "Webinaire : comment se lancer simplement ? Par où commencer ?", x: "Rediffusion d'un webinaire de la série sur la transition écologique.", u: "https://www.youtube.com/watch?v=LY86Qs2a4qE" },
  { genre: "video", tr: ["ecologique"], e: "Opco EP", t: "Webinaire : circuits courts, achats responsables, et concrètement, on fait quoi ?", x: "Rediffusion d'un webinaire de la série sur la transition écologique.", u: "https://youtu.be/jCYwscEQDxk" },
  { genre: "video", tr: ["ecologique", "numerique"], e: "Opco EP", t: "Webinaire : transitions numériques, énergétiques et écologiques, quelles compétences pour agir ?", x: "Rediffusion d'un webinaire consacré aux compétences.", u: "https://www.youtube.com/watch?v=2rPsa7opOeg" },
  { genre: "video", tr: ["ecologique"], e: "Opco EP", t: "Webinaire : engagez-vous, estimez votre degré de maturité !", x: "Rediffusion d'un webinaire de la série sur la transition écologique.", u: "https://www.youtube.com/watch?v=P55bQvXrGGg" },
  { genre: "video", tr: ["demographique"], e: "Opco EP", t: "La chaîne Opco EP : vidéos, podcasts et webinaires", x: "Notamment des témoignages sur l'alternance et le recrutement.", u: "https://www.opcoep.fr/chaine-opco-ep" },
  { genre: "accompagnement", tr: ["ecologique"], e: "Opco EP", t: "M'informer sur les transitions", x: "La page qui rassemble témoignages, webinaires, études de branche et événements.", u: "https://www.opcoep.fr/entreprise/offre-de-services/transition-ecologique-et-energetique/m-informer-sur-les-transitions" },
  { genre: "accompagnement", tr: ["ecologique"], e: "ADEME", t: "Mon parcours économies d'énergie", x: "L'accompagnement des entreprises pour réduire leurs consommations.", u: "https://agirpourlatransition.ademe.fr/entreprises/accompagnement" },
  { genre: "guide", tr: ["ecologique"], e: "ADEME", t: "Conseils pour les entreprises", x: "Les fiches conseils du site Agir pour la transition.", u: "https://agirpourlatransition.ademe.fr/entreprises/conseils", lu: false },
  { genre: "guide", tr: ["ecologique"], e: "ADEME", t: "Adaptation climatique en entreprise : anticipez les impacts", x: "Une entrée pour penser l'adaptation, pas seulement la réduction.", u: "https://agirpourlatransition.ademe.fr/entreprises/conseils/transverse/strategie/adaptation-climatique", lu: false },
  { genre: "temoignages", tr: ["ecologique"], e: "ADEME", t: "Témoignages d'entreprises accompagnées par l'ADEME", x: "Recueil publié par la librairie de l'ADEME.", u: "https://librairie.ademe.fr/industrie-et-production-durable/9017-10834-temoignages-d-entreprises-accompagnees-par-l-ademe.html", lu: false },
  { genre: "guide", tr: ["ecologique"], e: "ADEME", t: "Professionnels, comment faire des économies d'énergie en améliorant le confort au travail ?", x: "Guide publié par la librairie de l'ADEME.", u: "https://librairie.ademe.fr/batiment/7120-professionnels-comment-faire-des-economies-d-energie-en-ameliorant-le-confort-au-travail-.html", lu: false },
  { genre: "temoignages", tr: ["ecologique"], e: "Eurométropole de Strasbourg", t: "Label Éco-défis : les artisans labellisés en 2024", x: "Les actions distinguées, métier par métier.", u: SRC.ecodefis24.u },
  { genre: "temoignages", tr: ["numerique"], e: "France Num", t: "France Num : témoignages, guides et conseils", x: "Le portail public de la transformation numérique des TPE-PME, avec des témoignages classés par secteur.", u: "https://www.francenum.gouv.fr/", lu: false },
  { genre: "video", tr: ["numerique"], e: "France Num", t: "Connecte ta boîte, l'émission qui numérise les petites entreprises", x: "Des cas d'artisans et de commerçants accompagnés par des experts, et des tutoriels courts : signature électronique, coffre-fort numérique, vidéo de recrutement.", u: "https://www.francenum.gouv.fr/guides-et-conseils/strategie-numerique/plan-daction/connecte-ta-boite-lemission-qui-numerise-les", lu: false },
  { genre: "accompagnement", tr: ["numerique"], e: "Direction générale des entreprises", t: "Numériser ma TPE-PME", x: "La présentation de l'offre publique d'accompagnement au numérique.", u: "https://www.entreprises.gouv.fr/espace-entreprises/etre-accompagne/numeriser-ma-tpe-pme", lu: false },
  { genre: "guide", tr: ["numerique"], e: "Ministère de l'Économie", t: "Cinq conseils pour se prémunir contre les rançongiciels", x: "Les réflexes de base, à partager avec toute l'équipe.", u: "https://www.economie.gouv.fr/entreprises/assurer-sa-cybersecurite-et-la-protection-de-ses-donnees/cinq-conseils-pour-se-premunir" },
  { genre: "guide", tr: ["numerique"], e: "Cybermalveillance.gouv.fr", t: "Rançongiciels : que faire ?", x: "La fiche réflexe à garder sous la main.", u: "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/rancongiciels-ransomwares", lu: false },
  { genre: "guide", tr: ["numerique", "ecologique"], e: "CMA France", t: "Guide des actions locales en faveur de l'artisanat", x: "108 fiches d'actions menées avec les collectivités, dont le numérique et les transitions.", u: SRC.cmaActions.u },
  { genre: "guide", tr: ["demographique"], e: "Anact", t: "Travail des seniors, où en êtes-vous dans votre entreprise ?", x: "Guide pratique pour prévenir l'usure professionnelle et maintenir en emploi, avec des cas d'entreprises.", u: SRC.anactSeniors.u },
  { genre: "guide", tr: ["demographique"], e: "Anact", t: "Transmission des savoir-faire d'expérience", x: "La page de l'Anact consacrée à la méthode et à ses outils.", u: "https://www.anact.fr/transmission-des-savoir-faire-dexperience", lu: false },
  { genre: "guide", tr: ["demographique"], e: "Anact", t: "TPE : parler du travail pour comprendre les enjeux et agir efficacement", x: "Une démarche de discussion sur le travail pensée pour les très petites entreprises.", u: "https://www.anact.fr/tpe-parler-du-travail-pour-comprendre-les-enjeux-et-agir-efficacement", lu: false },
  { genre: "accompagnement", tr: ["demographique"], e: "Opco EP", t: "Maintenir les seniors en emploi (Auvergne-Rhône-Alpes)", x: "La fiche du parcours collectif de transmission des savoir-faire.", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-maintenir-les-seniors-en-emploi-aura-opcoep.pdf" },
  { genre: "guide", tr: ["demographique"], e: "France Travail", t: "Transfert de compétences : misez sur les seniors", x: "Tutorat, parrainage, mentorat et alternance pour ne pas perdre un savoir-faire.", u: "https://www.francetravail.fr/employeur/des-conseils-pour-gerer-vos-ress/formation-competences-evolution/transfert-de-competences--misez.html" },
  { genre: "etude", tr: ["demographique"], e: "CMA France", t: "La transmission-reprise d'entreprise dans l'artisanat et les TPE", x: "Chiffres et pistes d'action, janvier 2026.", u: "https://www.artisanat.fr/system/files/medias/file/2026/01/20260109_LB_Transmission_reprise_VF.pdf" },
  { genre: "guide", tr: ["demographique"], e: "Service public", t: "Anticiper et préparer la transmission d'entreprise", x: "La fiche officielle des étapes à prévoir.", u: "https://entreprendre.service-public.gouv.fr/vosdroits/F35966", lu: false },
  { genre: "etude", tr: ["numerique"], e: "Direction générale des entreprises", t: "Baromètre France Num 2026 : quatre TPE-PME sur dix utilisent l'intelligence artificielle", x: "Les chiffres de l'enquête menée auprès de plus de 9 000 entreprises.", u: "https://www.entreprises.gouv.fr/espace-presse/barometre-france-num-2026-quatre-tpe-pme-sur-dix-utilisent-desormais-lintelligence" },
  { genre: "guide", tr: ["numerique"], e: "Direction générale des entreprises", t: "Intelligence artificielle et artisanat : usages, conditions de réussite et cadre de confiance", x: "Les usages par famille de métiers et la méthode pour démarrer.", u: "https://www.entreprises.gouv.fr/decryptages-de-nos-experts/intelligence-artificielle-et-artisanat-usages-conditions-de-reussite-et" },
  { genre: "guide", tr: ["numerique"], e: "Direction générale des entreprises", t: "Adoption de l'IA : fiches pratiques à destination des artisans", x: "Des fiches à remettre à un dirigeant.", u: "https://www.entreprises.gouv.fr/la-dge/publications/adoption-de-lia-fiches-pratiques-destination-des-artisans", lu: false },
  { genre: "etude", tr: ["numerique"], e: "CMA France", t: "Livre blanc sur l'intelligence artificielle dans l'artisanat", x: "Chiffres d'usage, expérimentations des chambres de métiers, juillet 2025.", u: "https://www.artisanat.fr/system/files/medias/file/2025/07/20250701-LivreBlanc_IA.pdf" },
  { genre: "accompagnement", tr: ["numerique"], e: "Opco EP", t: "Nouveaux usages du numérique (Occitanie)", x: "Ateliers, audit, accompagnement et formations pour intégrer l'IA dans une petite entreprise.", u: "https://www.opcoep.fr/entreprise/actions-regionales/occitanie/nouveaux-usages-du-numerique" },
  { genre: "video", tr: ["numerique"], e: "Opco EP", t: "IA et communication : le témoignage d'une dirigeante de TPE", x: "Vidéo de la série sur les nouveaux usages du numérique.", u: "https://www.youtube.com/watch?v=NSOvqFFVdwA", lu: false },
  { genre: "guide", tr: ["demographique"], e: "Centre des jeunes dirigeants", t: "Guide pratique pour expérimenter la semaine de 4 jours", x: "Méthode en cinq étapes et témoignages de petites entreprises.", u: SRC.cjd.u },
  { genre: "accompagnement", tr: ["demographique"], e: "Opco EP", t: "Ateliers Seniors et compétences (Pays de la Loire)", x: "Trois ateliers : avant l'embauche, en cours de carrière, avant le départ.", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-seniors-pl-opcoep.pdf" },
  { genre: "accompagnement", tr: ["demographique"], e: "Opco EP", t: "Bienvenue dans mon entreprise : développer sa marque employeur (Provence-Alpes-Côte d'Azur)", x: "Un accompagnement collectif et individuel pour les entreprises de moins de 50 salariés.", u: "https://www.opcoep.fr/ressources/centre-ressources/fiche/actions-regionales/fiche-bienvenue-dans-mon-entreprise-paca-opcoep.pdf" },
  { genre: "temoignages", tr: ["demographique"], e: "CAPEB", t: "Trophée Quali'Vie : la qualité de vie au travail dans les entreprises de proximité", x: "Un trophée de l'U2P pour les entreprises de 20 salariés au plus, dont l'implication des salariés est un critère.", u: "https://www.capeb.fr/actualites/trophee-qualivie-2026-valorisez-vos-actions-en-faveur-de-la-qualite-de-vie-au-travail" },
  { genre: "etude", tr: ["ecologique", "numerique", "demographique"], e: "Opco EP", t: "Rapport d'activité 2025 : les temps forts en région", x: "Les actions menées avec les entreprises de proximité, région par région.", u: SRC.ra2025.u }
];
})();
