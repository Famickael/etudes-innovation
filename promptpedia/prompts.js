/* Promptpédia : recueil de départ.
   Sert de secours quand la base partagée ne répond pas, et de source pour l'amorçage de la base.
   Les mots entre crochets sont à remplacer avant d'envoyer le prompt. */
window.PROMPTPEDIA_DEPART = [
  /* ---------- Diagnostic et besoins ---------- */
  {
    titre: "Préparer les questions d'un diagnostic de compétences",
    thematique: "diagnostic", public_cible: "entreprise",
    contexte: "Avant une première visite dans une petite entreprise que vous connaissez peu.",
    prompt: "Vous êtes conseiller formation dans un opérateur de compétences qui accompagne des entreprises de proximité (artisanat, commerce, services, professions libérales).\n\nJe prépare un premier entretien de diagnostic avec le dirigeant d'une entreprise de [nombre] salariés, dans le secteur [secteur ou branche]. Contexte connu : [contexte : croissance, départs, nouveau marché, difficultés de recrutement…].\n\nProposez un guide d'entretien de 45 minutes, en cinq temps : activité et projets à deux ans, organisation et métiers, compétences clés et fragilités, pratiques actuelles de formation et de recrutement, priorités du dirigeant.\nPour chaque temps, donnez 3 à 4 questions ouvertes, formulées simplement, sans jargon de la formation professionnelle.\nTerminez par 3 signaux d'alerte à repérer pendant l'échange."
  },
  {
    titre: "Transformer des notes de visite en synthèse de besoins",
    thematique: "diagnostic", public_cible: "interne",
    contexte: "Après un rendez-vous, pour structurer vos notes. Retirez les noms des personnes avant de coller vos notes.",
    prompt: "Voici mes notes brutes prises lors d'un rendez-vous avec une entreprise de [nombre] salariés du secteur [secteur]. Elles ne contiennent aucun nom de personne.\n\n[coller les notes]\n\nRédigez une synthèse d'une page, organisée ainsi :\n1. Situation de l'entreprise en trois phrases.\n2. Besoins en compétences, classés en trois horizons : immédiat, dans l'année, à deux ans.\n3. Pour chaque besoin : métier concerné, nombre de personnes, ce qui le déclenche.\n4. Points non éclaircis, à vérifier au prochain échange.\n\nN'ajoutez aucune information absente de mes notes. Si une donnée manque, écrivez « à préciser »."
  },
  {
    titre: "Cartographier les compétences d'un métier",
    thematique: "diagnostic", public_cible: "entreprise",
    contexte: "Pour aider un dirigeant à mettre des mots sur ce que font réellement ses salariés.",
    prompt: "Vous aidez un dirigeant de petite entreprise à décrire les compétences d'un métier de son équipe.\n\nMétier : [intitulé du métier]. Secteur : [secteur]. Particularités de l'entreprise : [équipements, clientèle, taille de l'équipe].\n\nProposez un tableau de 10 à 12 compétences, réparties en trois familles : techniques, relationnelles, organisationnelles. Pour chaque compétence, décrivez en une phrase ce que la personne sait faire à trois niveaux : débutant, autonome, référent.\n\nUtilisez des verbes d'action et le vocabulaire du métier. Signalez les compétences que vous supposez sans certitude, pour que le dirigeant les confirme ou les corrige."
  },
  /* ---------- Plan de développement des compétences ---------- */
  {
    titre: "Prioriser les actions d'un plan de formation",
    thematique: "plan", public_cible: "entreprise",
    contexte: "Quand la liste des souhaits de formation dépasse le budget et le temps disponibles.",
    prompt: "Vous accompagnez une entreprise de [nombre] salariés du secteur [secteur] dans la construction de son plan de développement des compétences.\n\nVoici les besoins recensés, sans nom de personne :\n[liste des besoins : métier, compétence visée, nombre de salariés]\n\nObjectifs de l'entreprise pour l'année : [objectifs].\n\nClassez ces besoins en trois niveaux de priorité, en expliquant votre critère pour chacun : obligation réglementaire ou de sécurité, lien direct avec un objectif de l'entreprise, développement à plus long terme.\nProposez ensuite un calendrier sur douze mois qui tient compte des périodes de forte activité : [périodes].\nPrésentez le résultat sous forme de tableau, puis listez les arbitrages que le dirigeant devra trancher."
  },
  {
    titre: "Rédiger un cahier des charges de formation",
    thematique: "plan", public_cible: "entreprise",
    contexte: "Pour aider une entreprise à consulter des organismes de formation sur un besoin précis.",
    prompt: "Rédigez un cahier des charges de formation, de deux pages maximum, qu'une petite entreprise enverra à des organismes de formation.\n\nÉléments connus :\n- Entreprise : [secteur, taille]\n- Public : [métiers, nombre de participants, niveau de départ]\n- Situation de travail à améliorer : [description]\n- Résultat attendu après la formation : [ce que les personnes sauront faire]\n- Contraintes : [durée, lieu, période, présentiel ou distance]\n\nStructure attendue : contexte, objectifs formulés en capacités observables, public, contenu attendu, modalités, évaluation des acquis, éléments demandés dans la réponse (programme, intervenant, prix, dates).\nPosez-moi d'abord les questions nécessaires si un élément indispensable manque."
  },
  {
    titre: "Comparer des programmes de formation",
    thematique: "plan", public_cible: "entreprise",
    contexte: "Quand l'entreprise hésite entre plusieurs offres pour un même besoin.",
    prompt: "Voici le besoin d'une entreprise et les programmes de [nombre] organismes de formation.\n\nBesoin : [objectif, public, contraintes]\n\nProgramme A : [coller]\nProgramme B : [coller]\nProgramme C : [coller]\n\nComparez-les dans un tableau selon ces critères : adéquation des objectifs au besoin, part de mise en pratique, durée et rythme, modalités d'évaluation, prérequis, certification éventuelle.\nIndiquez pour chaque programme ses deux points forts et ses deux limites, puis les questions à poser à chaque organisme avant de décider.\nRestez factuel : ne déduisez rien qui ne figure pas dans les programmes, et ne désignez pas de vainqueur."
  },
  /* ---------- Alternance et recrutement ---------- */
  {
    titre: "Rédiger une offre d'alternance attractive",
    thematique: "alternance", public_cible: "entreprise",
    contexte: "Pour une entreprise qui recrute son premier alternant ou qui peine à recevoir des candidatures.",
    prompt: "Rédigez une offre d'alternance pour une entreprise de proximité.\n\n- Entreprise : [activité, taille, ville]\n- Métier préparé et diplôme ou titre visé : [métier, diplôme]\n- Missions confiées, de la première semaine à la fin du contrat : [missions]\n- Ce que l'entreprise apporte : [encadrement, équipe, matériel, horaires, avantages]\n- Profil recherché : [qualités attendues, sans exigence superflue]\n\nL'annonce doit s'adresser à un jeune de 16 à 25 ans ou à une personne en reconversion : phrases courtes, tutoiement possible selon le choix de l'entreprise [tutoiement ou vouvoiement], 200 mots maximum, un titre clair, les missions avant les exigences.\nVeillez à ce qu'aucune formulation ne soit discriminatoire. Proposez deux variantes de titre."
  },
  {
    titre: "Construire le parcours d'accueil d'un alternant",
    thematique: "alternance", public_cible: "entreprise",
    contexte: "Pour sécuriser les premières semaines et limiter les ruptures de contrat.",
    prompt: "Vous conseillez un maître d'apprentissage ou un tuteur dans une entreprise de [nombre] salariés, métier : [métier]. L'alternant prépare [diplôme ou titre] et alterne selon ce rythme : [rythme].\n\nProposez un parcours d'accueil sur les huit premières semaines en entreprise :\n- le premier jour, heure par heure ;\n- pour chaque semaine : les tâches confiées, ce que l'alternant doit observer, ce qu'il doit réussir seul, le point à faire avec le tuteur ;\n- trois moments d'échange avec le centre de formation.\n\nAjoutez une liste des signes qui doivent alerter le tuteur (retards, isolement, incompréhension des consignes) et, pour chacun, une façon simple d'en parler."
  },
  {
    titre: "Préparer l'entretien de recrutement d'un alternant",
    thematique: "alternance", public_cible: "entreprise",
    contexte: "Pour un dirigeant qui n'a pas l'habitude de recruter.",
    prompt: "Préparez une trame d'entretien de 30 minutes pour recruter un alternant au métier de [métier], dans une entreprise de [secteur, taille].\n\nLa trame comprend : une présentation de l'entreprise en deux minutes, 8 questions qui explorent la motivation pour le métier, la compréhension de l'alternance et la capacité à apprendre, une mise en situation courte liée au métier, et le temps des questions du candidat.\n\nPour chaque question, indiquez ce qu'une bonne réponse révèle. Écartez toute question sur la vie privée, l'origine, la santé ou la situation familiale, et rappelez-le en introduction.\nTerminez par une grille d'évaluation en cinq critères notés de 1 à 4."
  },
  /* ---------- Dispositifs et financements ---------- */
  {
    titre: "Expliquer un dispositif à un dirigeant, sans jargon",
    thematique: "financement", public_cible: "entreprise",
    contexte: "Collez toujours la règle officielle à jour : l'assistant ne connaît pas les barèmes en vigueur.",
    prompt: "Voici le texte officiel et à jour qui décrit un dispositif de formation :\n\n[coller la fiche ou la règle de prise en charge en vigueur]\n\nÀ partir de ce texte uniquement, expliquez ce dispositif à un dirigeant de petite entreprise qui n'a jamais entendu ces termes. Structure : à quoi il sert, pour qui, ce que l'entreprise doit faire et dans quel ordre, ce qui est pris en charge, les délais à respecter, les erreurs fréquentes.\n\n250 mots maximum, phrases courtes, chaque sigle expliqué à sa première apparition. Ne citez aucun montant, taux ou délai qui ne figure pas dans le texte fourni. Si le texte ne répond pas à une question évidente, signalez-le au lieu de compléter."
  },
  {
    titre: "Orienter un projet vers le bon dispositif",
    thematique: "financement", public_cible: "entreprise",
    contexte: "Pour vérifier votre raisonnement sur un cas, jamais pour remplacer les règles officielles.",
    prompt: "Vous m'aidez à raisonner sur un cas d'entreprise. Voici les dispositifs possibles et leurs conditions, tels que publiés à ce jour :\n\n[coller les conditions des dispositifs envisagés : plan de développement des compétences, contrat d'apprentissage, contrat de professionnalisation, période de reconversion, validation des acquis de l'expérience, préparation opérationnelle à l'emploi…]\n\nCas : entreprise de [nombre] salariés, secteur [secteur]. Projet : [description]. Personne concernée : [statut : salarié, demandeur d'emploi, jeune ; ancienneté ; sans nom].\n\nPour chaque dispositif, dites s'il paraît adapté, pourquoi, et quelle condition reste à vérifier. Présentez le résultat en tableau, puis indiquez les trois questions à poser à l'entreprise pour trancher.\nAppuyez-vous uniquement sur les conditions fournies et signalez toute incertitude."
  },
  {
    titre: "Dresser la liste des pièces d'un dossier",
    thematique: "financement", public_cible: "entreprise",
    contexte: "Pour envoyer à l'entreprise un récapitulatif clair avant le dépôt de sa demande.",
    prompt: "À partir de la procédure ci-dessous, rédigez pour une entreprise une liste de contrôle à suivre avant de déposer sa demande.\n\nProcédure en vigueur : [coller la procédure ou la notice]\nSituation de l'entreprise : [type de demande, date de début prévue de la formation ou du contrat]\n\nPrésentez : les pièces à réunir, dans l'ordre où il faut les obtenir, qui les fournit (entreprise, organisme de formation, salarié), les dates limites calculées à partir de la date de début indiquée, et les motifs de refus les plus fréquents cités dans la procédure.\nFormat : cases à cocher, une ligne par pièce. Ne mentionnez aucune pièce ni aucun délai absent de la procédure."
  },
  /* ---------- Parcours des salariés ---------- */
  {
    titre: "Préparer un entretien de parcours professionnel",
    thematique: "parcours", public_cible: "entreprise",
    contexte: "Pour outiller un dirigeant qui doit conduire ces entretiens avec ses salariés.",
    prompt: "Vous aidez le dirigeant d'une entreprise de [nombre] salariés à préparer les entretiens consacrés au parcours professionnel de ses collaborateurs.\n\nMétier du salarié : [métier]. Ancienneté : [durée]. Évolutions possibles dans l'entreprise : [évolutions]. Ne mentionnez aucun nom.\n\nProposez :\n1. une trame d'entretien d'une heure, distincte de l'évaluation du travail : parcours et compétences acquises, souhaits d'évolution, besoins de formation, suites à donner ;\n2. dix questions ouvertes, dont trois sur les compétences que le salarié aimerait développer ;\n3. un modèle de compte rendu d'une page, signé par les deux parties.\n\nRappelez en introduction que les obligations légales de cet entretien sont à vérifier sur les sources officielles en vigueur."
  },
  {
    titre: "Répondre à un salarié qui veut évoluer ou se reconvertir",
    thematique: "parcours", public_cible: "salarie",
    contexte: "Pour répondre clairement à un collaborateur qui vous sollicite, puis l'orienter vers le bon interlocuteur.",
    prompt: "Un salarié d'une entreprise de proximité me demande comment faire évoluer son parcours. Sa situation, sans élément permettant de l'identifier : métier [métier], ancienneté [durée], projet [projet : changer de métier, monter en qualification, faire reconnaître son expérience].\n\nRédigez une réponse bienveillante et concrète, de 200 mots maximum, qui :\n- reformule son projet ;\n- présente les grandes pistes à explorer, sans entrer dans les montants ni les conditions détaillées : formation dans le cadre de l'entreprise, compte personnel de formation, validation des acquis de l'expérience, reconversion, conseil en évolution professionnelle ;\n- précise pour chaque piste à qui s'adresser en premier ;\n- propose trois questions pour l'aider à préciser son projet.\n\nPas de promesse de financement. Ton simple, vouvoiement."
  },
  {
    titre: "Bâtir un plan de transmission des savoir-faire",
    thematique: "parcours", public_cible: "entreprise",
    contexte: "Quand un salarié expérimenté va partir et que son savoir-faire n'est écrit nulle part.",
    prompt: "Dans une entreprise de [nombre] salariés, un collaborateur expérimenté au poste de [métier] quittera l'entreprise dans [délai]. Son savoir-faire n'est pas formalisé.\n\nProposez un plan de transmission en quatre étapes : repérer les savoir-faire critiques, choisir la ou les personnes qui les recevront, organiser la transmission en situation de travail, vérifier que la relève sait faire seule.\n\nPour chaque étape : durée conseillée, rôle du dirigeant, rôle du salarié expérimenté, outil simple à utiliser (fiche, vidéo courte, travail en binôme). Ajoutez dix questions à poser au salarié expérimenté pour faire émerger ce qu'il fait « sans y penser ».\nAdaptez les exemples au métier indiqué."
  },
  /* ---------- Transitions et métiers de demain ---------- */
  {
    titre: "Repérer les effets de la transition écologique sur un métier",
    thematique: "transitions", public_cible: "entreprise",
    contexte: "Pour ouvrir la discussion avec un dirigeant ; les pistes sont à confronter aux études de la branche.",
    prompt: "Vous aidez un conseiller formation à préparer un échange avec le dirigeant d'une entreprise de [secteur], [nombre] salariés, métier principal : [métier].\n\nListez les évolutions liées à la transition écologique susceptibles de toucher ce métier dans les trois à cinq ans : réglementation, attentes des clients, matériaux et produits, énergie, déchets, déplacements.\nPour chaque évolution : ce qui change concrètement dans les gestes de travail, la compétence à acquérir, un premier pas réaliste pour une petite entreprise.\n\nPrésentez un tableau, classé de l'effet le plus proche au plus lointain. Distinguez clairement ce qui est une obligation connue de ce qui est une tendance, et indiquez les points que je dois vérifier auprès d'une source officielle ou d'une étude de branche."
  },
  {
    titre: "Évaluer la maturité numérique d'une petite entreprise",
    thematique: "transitions", public_cible: "entreprise",
    contexte: "Pour un premier état des lieux en rendez-vous, sans outil particulier.",
    prompt: "Concevez un questionnaire d'état des lieux numérique pour une entreprise de [nombre] salariés du secteur [secteur], à remplir en 15 minutes avec le dirigeant.\n\nSix domaines : relation client et visibilité en ligne, gestion et facturation, outils du métier, travail en équipe et partage d'information, sécurité et protection des données, usage de l'intelligence artificielle.\nPour chaque domaine : trois questions fermées à quatre niveaux de réponse, décrits en mots simples.\n\nAjoutez une grille de lecture : pour chaque domaine, ce que signifie un niveau faible, et le type de compétence à développer en priorité. N'inventez pas de score global : le but est de repérer deux ou trois priorités."
  },
  {
    titre: "Imaginer l'évolution d'un métier à cinq ans",
    thematique: "transitions", public_cible: "interne",
    contexte: "Pour nourrir une réflexion prospective ; à croiser avec Horizon et les observatoires de branche.",
    prompt: "Je réfléchis à l'évolution du métier de [métier] dans les entreprises de proximité d'ici cinq ans.\n\nVoici les données dont je dispose : [coller les éléments tirés d'une étude, d'un observatoire de branche ou d'Horizon].\n\nÀ partir de ces données, décrivez trois scénarios contrastés (continuité, transformation progressive, rupture). Pour chacun : ce qui le déclenche, les activités qui disparaissent, celles qui apparaissent, les compétences à renforcer, les conséquences pour l'offre de formation.\nTerminez par les cinq compétences utiles dans les trois scénarios.\n\nSéparez nettement ce qui vient de mes données de ce qui relève de votre hypothèse."
  },
  /* ---------- Écrits et pédagogie ---------- */
  {
    titre: "Rédiger un compte rendu de rendez-vous pour l'entreprise",
    thematique: "communication", public_cible: "entreprise",
    contexte: "Pour envoyer au dirigeant, après l'échange, un message court qui engage la suite.",
    prompt: "Rédigez le message que j'envoie à un dirigeant après notre rendez-vous.\n\nPoints abordés : [points]\nDécisions prises : [décisions]\nCe que l'entreprise doit faire, et pour quand : [actions]\nCe que je fais de mon côté, et pour quand : [actions]\nProchain contact : [date]\n\nContraintes : 150 mots maximum, vouvoiement, ton cordial et direct, une liste à puces pour les actions, aucune formule administrative, aucun sigle non expliqué. Proposez un objet de message de moins de huit mots."
  },
  {
    titre: "Reformuler un texte réglementaire en langage clair",
    thematique: "communication", public_cible: "entreprise",
    contexte: "Pour rendre lisible une règle, un courrier ou une notice, sans en changer le sens.",
    prompt: "Voici un texte administratif ou réglementaire :\n\n[coller le texte]\n\nRéécrivez-le pour un dirigeant de petite entreprise, en langage clair : phrases de moins de vingt mots, voix active, un seul message par phrase, sigles développés, ordre chronologique des démarches.\n\nConservez strictement le sens, les conditions, les dates et les montants. Ne supprimez aucune obligation.\nÀ la fin, listez les passages que vous avez trouvés ambigus dans le texte d'origine, pour que je les vérifie."
  },
  {
    titre: "Relancer une entreprise avec tact",
    thematique: "communication", public_cible: "entreprise",
    contexte: "Quand un dossier attend une pièce ou une décision depuis plusieurs semaines.",
    prompt: "Rédigez un message de relance pour une entreprise qui n'a pas donné suite.\n\nObjet de la relance : [pièce manquante, décision attendue, rendez-vous à fixer]\nDate du dernier échange : [date]\nConséquence si rien n'est fait, et à quelle échéance : [conséquence]\nAide que je peux apporter : [aide]\n\nProposez deux versions : une première relance, légère, et une seconde, plus ferme mais toujours courtoise. 100 mots maximum chacune, vouvoiement, sans reproche ni formule culpabilisante, avec une action unique et claire demandée au destinataire."
  },
  /* ---------- Rendez-vous et suivi ---------- */
  {
    titre: "Se préparer à un rendez-vous avec un dirigeant",
    thematique: "rendez-vous", public_cible: "interne",
    contexte: "Dix minutes avant un rendez-vous, pour arriver avec les bonnes questions.",
    prompt: "Je rencontre dans [délai] le dirigeant d'une entreprise de [nombre] salariés, activité : [activité], territoire : [territoire]. Motif du rendez-vous : [motif]. Ce que je sais déjà : [informations, sans donnée personnelle].\n\nAidez-moi à me préparer :\n1. cinq enjeux probables pour une entreprise de ce type en ce moment, à formuler comme des hypothèses à vérifier ;\n2. les sept questions les plus utiles à poser, dans l'ordre ;\n3. trois objections ou réticences possibles et une façon d'y répondre ;\n4. ce que je dois avoir obtenu à la fin du rendez-vous pour qu'il soit utile.\n\nRestez concret et tenez sur une page."
  },
  {
    titre: "Répondre aux réticences d'un dirigeant face à la formation",
    thematique: "rendez-vous", public_cible: "entreprise",
    contexte: "Pour vous entraîner avant un échange délicat : « pas le temps », « ils partiront ensuite ».",
    prompt: "Jouez le rôle d'un dirigeant de petite entreprise du secteur [secteur], [nombre] salariés, réticent à former ses salariés. Sa principale objection : [objection : manque de temps, coût, crainte du départ des salariés formés, mauvaise expérience passée].\n\nNous allons simuler un échange. Je suis le conseiller formation. Répondez comme le ferait ce dirigeant, de façon réaliste, en deux ou trois phrases, et ne cédez pas trop vite.\n\nAprès six échanges, sortez du rôle et dites-moi : ce qui a porté dans mes arguments, ce qui a fermé la discussion, et deux formulations que j'aurais pu employer."
  },
  {
    titre: "Établir un plan d'action de suivi",
    thematique: "rendez-vous", public_cible: "interne",
    contexte: "Pour transformer une série d'échanges en feuille de route partagée avec l'entreprise.",
    prompt: "À partir des éléments ci-dessous, construisez un plan d'action sur six mois pour accompagner une entreprise de [nombre] salariés.\n\nBesoins retenus : [besoins]\nDispositifs envisagés : [dispositifs]\nContraintes de l'entreprise : [saisonnalité, disponibilité, budget]\n\nPrésentez un tableau : action, responsable (entreprise, conseiller, organisme de formation), échéance, livrable attendu, point de vigilance.\nAjoutez trois jalons de suivi avec, pour chacun, la question à se poser pour savoir si le plan avance. Limitez-vous à dix actions."
  }
];
