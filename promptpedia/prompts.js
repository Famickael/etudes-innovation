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
  }  ,
  /* ---------- Offre de services OPCO EP (pensés pour Copilot) ---------- */
  {
    titre: "Choisir les offres de services adaptées à une entreprise",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Après un diagnostic, pour ne rien oublier de l'offre de services. Joignez les fiches à jour avec « / » dans Copilot, ou collez-les.",
    prompt: "Vous m'aidez à faire correspondre les besoins d'une entreprise avec l'offre de services d'OPCO EP.\n\nSources à utiliser, et elles seules : [joindre ou coller les fiches à jour : Sélexion, plan de développement des compétences, formation en situation de travail, formation interne, formation à distance, Prestation Conseil RH, bilan de compétences, période de reconversion, validation des acquis de l'expérience, préparation opérationnelle à l'emploi, Hub de l'alternance, offres numérique et intelligence artificielle, transition écologique, handicap, cofinancements]\n\nEntreprise : [secteur ou branche], [nombre] salariés, [département].\nBesoins repérés : [besoins, sans nom de personne]\n\nPrésentez un tableau : besoin, offre de services la plus adaptée, pourquoi, condition à vérifier, première démarche de l'entreprise.\nAjoutez les offres auxquelles l'entreprise n'a pas pensé et qui pourraient lui servir, en le justifiant.\nNe citez aucun montant, taux ou critère absent des sources. Indiquez pour chaque ligne la source utilisée."
  },
  {
    titre: "Présenter Sélexion à un dirigeant",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Pour faire connaître le catalogue de formations sélectionnées par OPCO EP. Fonctionne dans Copilot pour Outlook.",
    prompt: "Rédigez un message à un dirigeant de petite entreprise pour lui présenter Sélexion, le catalogue de formations sélectionnées par OPCO EP.\n\nFiche de présentation à jour : [joindre ou coller la fiche Sélexion]\nEntreprise : [secteur], [nombre] salariés, [ville ou département]\nBesoin exprimé lors de notre échange : [besoin]\n\nLe message explique en 120 mots maximum : ce qu'est Sélexion, en quoi il répond au besoin exprimé, comment inscrire un salarié, et ce que je peux faire pour l'aider.\nVouvoiement, ton direct, une seule action demandée à la fin. Reprenez les conditions de prise en charge uniquement telles qu'elles figurent dans la fiche. Proposez un objet de moins de huit mots."
  },
  {
    titre: "Sélectionner des formations dans un catalogue",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Quand la recherche dans Sélexion renvoie beaucoup de résultats pour un même besoin.",
    prompt: "Voici des formations issues du catalogue Sélexion, copiées depuis le site :\n\n[coller les fiches ou la liste de résultats : intitulé, objectifs, durée, modalité, lieu, dates]\n\nBesoin de l'entreprise : [compétence visée, métier, niveau de départ]\nContraintes : [période possible, présentiel ou distance, distance maximale]\n\nRetenez les trois formations les plus adaptées. Pour chacune : en quoi elle répond au besoin, ce qu'elle ne couvre pas, les prérequis, la prochaine session compatible avec les contraintes.\nPrésentez un tableau comparatif puis une recommandation en deux phrases. Si aucune formation ne convient vraiment, dites-le et précisez ce qu'il faudrait chercher."
  },
  {
    titre: "Comparer formation en situation de travail, formation interne et formation à distance",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Pour une entreprise qui ne peut pas libérer ses salariés plusieurs jours de suite.",
    prompt: "Une entreprise de [nombre] salariés du secteur [secteur] veut développer cette compétence : [compétence], pour [nombre] personnes au poste de [métier]. Contrainte principale : [contrainte : absence impossible, horaires décalés, site isolé].\n\nRègles et critères à jour : [joindre ou coller les fiches : formation en situation de travail, formation interne, formation ouverte et à distance]\n\nComparez ces trois modalités pour ce cas précis : ce que cela demande à l'entreprise, qui forme, comment on prouve que la formation a eu lieu, avantages, limites.\nConcluez par la modalité la plus réaliste et les trois premières étapes pour la mettre en place. Appuyez-vous seulement sur les fiches fournies pour tout ce qui touche au financement."
  },
  {
    titre: "Proposer la Prestation Conseil RH",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Quand le besoin dépasse la formation : recrutement, organisation, gestion des parcours.",
    prompt: "Je veux proposer à un dirigeant la Prestation Conseil RH, un accompagnement en ressources humaines réalisé par un prestataire externe et cofinancé par l'État.\n\nCahier des charges et conditions en vigueur : [joindre ou coller]\nSituation de l'entreprise : [secteur], [nombre] salariés. Difficultés observées : [difficultés : recrutement, départs, organisation, absence de fonction RH]\n\nPréparez : un argumentaire oral de deux minutes qui part des difficultés du dirigeant et non du dispositif ; les trois bénéfices concrets à attendre ; les engagements que cela suppose pour l'entreprise ; les réponses à deux objections probables.\nNe promettez aucun résultat et ne citez aucune condition absente du document fourni."
  },
  {
    titre: "Construire un parcours numérique et intelligence artificielle",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Pour une entreprise qui veut « s'y mettre » sans savoir par où commencer.",
    prompt: "Une entreprise de [nombre] salariés du secteur [secteur] souhaite progresser sur le numérique et l'intelligence artificielle. Niveau actuel : [description]. Priorité du dirigeant : [priorité].\n\nRessources disponibles dans l'offre de services d'OPCO EP : [joindre ou coller les pages à jour : plateforme d'information en ligne, webinaires et événements, évaluation des compétences numériques avec PIX, formations du catalogue Sélexion, accompagnement]\n\nProposez un parcours en trois temps sur six mois : s'informer, s'évaluer, se former. Pour chaque temps : la ressource à mobiliser, qui est concerné dans l'entreprise, le temps à prévoir, le résultat attendu.\nTerminez par un message de dix lignes que je peux envoyer au dirigeant. N'inventez aucune ressource qui ne figure pas dans les pages fournies."
  },
  {
    titre: "Présenter l'offre transition écologique à une entreprise",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Pour aborder le sujet sans discours général, à partir du métier de l'entreprise.",
    prompt: "Préparez une présentation de cinq minutes de l'offre de services transition écologique et énergétique d'OPCO EP pour le dirigeant d'une entreprise de [secteur], [nombre] salariés.\n\nFiches à jour : [joindre ou coller les fiches : information, pré-diagnostic et diagnostic, accompagnement, formations]\n\nPartez de deux situations concrètes du métier de [métier] touchées par la transition écologique, puis présentez dans l'ordre : ce que l'entreprise peut faire seule pour s'informer, ce que l'accompagnement apporte, les formations possibles pour les salariés.\nDonnez le texte à dire, en phrases courtes, puis trois questions à poser au dirigeant pour savoir par quelle étape commencer. Tenez-vous au contenu des fiches."
  },
  {
    titre: "Orienter une entreprise qui veut recruter",
    thematique: "offre", public_cible: "entreprise", copilot: true,
    contexte: "Pour relier un besoin de recrutement aux services existants : alternance, préparation à l'emploi, tutorat.",
    prompt: "Une entreprise de [nombre] salariés du secteur [secteur] cherche à recruter au poste de [métier]. Urgence : [délai]. Profil visé : [jeune, demandeur d'emploi, personne en reconversion].\n\nPages et fiches à jour : [joindre ou coller : contrat d'apprentissage, contrat de professionnalisation, préparation opérationnelle à l'emploi, Hub de l'alternance, aides à l'embauche, tutorat et maître d'apprentissage]\n\nIndiquez la ou les solutions les plus adaptées, dans l'ordre où je dois les présenter, avec pour chacune : à qui elle s'adresse, ce que l'entreprise doit faire en premier, le délai réaliste avant l'arrivée de la personne, le service d'OPCO EP à utiliser.\nSignalez les aides dont les conditions restent à vérifier. Aucun montant qui ne figure pas dans les documents fournis."
  },
  {
    titre: "Rédiger une fiche d'une page sur l'offre pour un secteur",
    thematique: "offre", public_cible: "interne", copilot: true,
    contexte: "Pour préparer une tournée ou une réunion de branche. Utilisable dans Copilot pour Word.",
    prompt: "À partir des documents joints, rédigez une fiche d'une page qui présente l'offre de services d'OPCO EP aux entreprises du secteur [secteur ou branche].\n\nDocuments : [joindre avec « / » les fiches de l'offre de services et les critères de financement de la branche]\n\nStructure : trois situations fréquentes dans ce secteur, et pour chacune le service qui y répond ; les démarches en trois étapes ; qui contacter.\nStyle : titres courts, phrases de moins de vingt mots, aucun sigle non expliqué, vouvoiement.\nLes critères de financement doivent être repris à l'identique depuis les documents ; signalez en fin de fiche tout point que vous n'avez pas trouvé."
  },
  {
    titre: "Préparer une réunion d'information collective",
    thematique: "offre", public_cible: "interne", copilot: true,
    contexte: "Pour un webinaire ou une rencontre d'entreprises. Utilisable dans Copilot pour PowerPoint.",
    prompt: "Créez le plan d'une présentation de 20 minutes sur l'offre de services d'OPCO EP, destinée à des dirigeants de petites entreprises du territoire [territoire].\n\nSupports sources : [joindre les fiches de l'offre de services]\nThème de la rencontre : [thème : recruter en alternance, former ses salariés, numérique, transition écologique]\n\nDix diapositives au maximum : une idée par diapositive, un titre qui dit l'essentiel, trois lignes de texte au plus, une suggestion de visuel.\nCommencez par un problème que les dirigeants reconnaîtront, terminez par les démarches et les contacts. Ajoutez pour chaque diapositive les notes de l'orateur, et cinq questions probables de la salle avec une réponse fondée sur les supports."
  },
  {
    titre: "Faire le point sur une entreprise avant de la rappeler",
    thematique: "offre", public_cible: "interne", copilot: true,
    contexte: "Dans Copilot pour Microsoft 365, qui peut lire vos messages et vos réunions. Vérifiez que vous avez le droit d'y traiter ces informations.",
    prompt: "Résumez mes échanges des six derniers mois avec l'entreprise [nom de l'entreprise] : courriels, réunions et documents partagés.\n\nPrésentez : les besoins qu'elle a exprimés, les services d'OPCO EP déjà mobilisés ou évoqués, les engagements pris de part et d'autre et leur état, les questions restées sans réponse.\nTerminez par trois points à aborder lors de mon prochain appel et par les services de l'offre que je ne lui ai pas encore présentés.\nCitez la source de chaque élément (message ou réunion, avec sa date). Si une information manque, écrivez-le plutôt que de la supposer."
  },
  {
    titre: "Suivre les offres mobilisées par mes entreprises",
    thematique: "offre", public_cible: "interne", copilot: true,
    contexte: "Dans Copilot pour Excel, à partir de votre propre tableau de suivi.",
    prompt: "Dans ce tableau de suivi de mon portefeuille d'entreprises [décrire les colonnes : entreprise, secteur, effectif, services mobilisés, date du dernier contact], aidez-moi à :\n\n1. compter, par secteur et par tranche d'effectif, les entreprises qui ont mobilisé chaque service de l'offre ;\n2. repérer les entreprises sans contact depuis plus de [nombre] mois ;\n3. lister les entreprises qui n'ont mobilisé qu'un seul service, avec le service complémentaire le plus logique à leur présenter.\n\nProposez les formules ou le tableau croisé correspondant, expliquez-les en une phrase chacun, puis résumez en cinq lignes ce que ces chiffres disent de mon activité."
  },
  /* ---------- Compléments : diagnostic ---------- */
  {
    titre: "Repérer les écarts entre une fiche de poste et le travail réel",
    thematique: "diagnostic", public_cible: "entreprise",
    contexte: "Quand la fiche de poste date et que le métier a changé.",
    prompt: "Voici la fiche de poste d'un métier de l'entreprise, et la description de ce que la personne fait réellement aujourd'hui.\n\nFiche de poste : [coller]\nTravail réel décrit par le dirigeant ou le salarié, sans nom : [coller]\n\nComparez les deux : activités qui ont disparu, activités nouvelles, compétences devenues nécessaires et absentes de la fiche.\nProposez une fiche de poste mise à jour, puis la liste des compétences à développer, classées de la plus urgente à la moins urgente."
  },
  {
    titre: "Recueillir les besoins de formation des salariés",
    thematique: "diagnostic", public_cible: "salarie",
    contexte: "Pour une entreprise qui veut interroger son équipe avant de construire son plan.",
    prompt: "Concevez un questionnaire court que le dirigeant d'une entreprise de [nombre] salariés du secteur [secteur] remettra à son équipe pour recueillir les besoins de formation.\n\nDix questions au maximum, à remplir en cinq minutes : situations de travail où la personne se sent en difficulté, tâches qu'elle aimerait savoir faire, évolutions souhaitées, façon d'apprendre préférée, disponibilités.\nFormulez les questions simplement, sans vocabulaire de la formation. Ajoutez un texte d'introduction de trois lignes qui rassure sur l'usage des réponses, et une grille pour regrouper ensuite les réponses par compétence."
  },
  /* ---------- Compléments : plan ---------- */
  {
    titre: "Mesurer les effets d'une formation, trois mois après",
    thematique: "plan", public_cible: "entreprise",
    contexte: "Pour savoir si la formation a changé quelque chose dans le travail.",
    prompt: "Une formation sur [thème] a été suivie il y a trois mois par [nombre] salariés au poste de [métier]. Objectif de départ : [objectif].\n\nProposez : cinq questions à poser aux salariés formés, cinq questions à poser à leur responsable, et trois signes observables dans le travail qui montrent que la compétence est utilisée.\nAjoutez un modèle de bilan d'une demi-page que le dirigeant peut remplir, avec une conclusion à choisir : objectif atteint, à consolider, à reprendre."
  },
  {
    titre: "Convaincre un dirigeant de l'intérêt d'une formation",
    thematique: "plan", public_cible: "entreprise",
    contexte: "Pour passer d'un coût à un bénéfice, avec les chiffres de l'entreprise elle-même.",
    prompt: "Aidez-moi à montrer à un dirigeant ce qu'une formation peut lui rapporter.\n\nFormation envisagée : [thème, durée, nombre de salariés]\nProblème actuel et ce qu'il coûte, selon le dirigeant : [erreurs, temps perdu, clients mécontents, départs]\n\nConstruisez un raisonnement simple en quatre lignes : situation actuelle, ce que la formation change, gain attendu, ce que cela demande à l'entreprise.\nN'inventez aucun chiffre : utilisez ceux que j'ai donnés, et indiquez les deux données qu'il faudrait demander au dirigeant pour rendre le raisonnement plus solide."
  },
  /* ---------- Compléments : alternance ---------- */
  {
    titre: "Expliquer la différence entre apprentissage et professionnalisation",
    thematique: "alternance", public_cible: "entreprise",
    contexte: "Collez les fiches officielles à jour : les règles et les aides évoluent chaque année.",
    prompt: "À partir des deux fiches officielles ci-dessous, expliquez à un dirigeant la différence entre le contrat d'apprentissage et le contrat de professionnalisation.\n\nFiche contrat d'apprentissage : [coller]\nFiche contrat de professionnalisation : [coller]\n\nPrésentez un tableau comparatif : public, diplôme ou qualification visée, durée, temps en formation, rémunération, accompagnement dans l'entreprise, démarches.\nPuis, pour ce cas : [profil du candidat, métier, objectif de l'entreprise], indiquez le contrat qui paraît le plus adapté et ce qu'il reste à vérifier. Rien qui ne figure dans les fiches."
  },
  {
    titre: "Préparer le bilan de mi-parcours d'un alternant",
    thematique: "alternance", public_cible: "salarie",
    contexte: "Pour un tuteur qui veut un échange utile, et pas seulement une formalité.",
    prompt: "Préparez la trame d'un entretien de mi-parcours de 45 minutes entre un tuteur et son alternant au métier de [métier], en [année de formation].\n\nLa trame comprend : ce qui est acquis, ce qui reste difficile, la relation avec l'équipe, le lien avec le centre de formation, les objectifs des mois à venir.\nPour chaque partie : deux questions pour l'alternant, une question que le tuteur doit se poser à lui-même.\nAjoutez un modèle de compte rendu d'une page avec trois objectifs datés, rédigé pour être compris par un jeune."
  },
  {
    titre: "Désamorcer une tension entre un alternant et son entreprise",
    thematique: "alternance", public_cible: "entreprise",
    contexte: "Dès les premiers signes, avant que la rupture du contrat ne soit envisagée.",
    prompt: "Une tension est apparue entre un alternant et son entreprise. Situation, sans élément permettant d'identifier les personnes : [faits observés, point de vue de l'entreprise, point de vue de l'alternant s'il est connu].\n\nAidez-moi à préparer un échange à trois avec le tuteur et l'alternant : formulation neutre du problème, questions pour que chacun s'exprime, trois pistes d'ajustement réalistes, engagements à noter à la fin.\nIndiquez aussi les situations où je dois orienter vers un autre interlocuteur (centre de formation, médiateur de l'apprentissage, service compétent) au lieu de chercher un arrangement."
  },
  /* ---------- Compléments : financement ---------- */
  {
    titre: "Vérifier une demande avant son dépôt",
    thematique: "financement", public_cible: "entreprise",
    contexte: "Pour éviter un aller-retour. Retirez les données personnelles des pièces avant de les coller.",
    prompt: "Voici les règles de prise en charge applicables et le contenu d'une demande que l'entreprise s'apprête à déposer.\n\nRègles en vigueur : [coller]\nDemande, sans nom ni donnée personnelle : [coller les éléments : type d'action, dates, durée, organisme, coûts, public]\n\nContrôlez point par point la conformité de la demande aux règles. Présentez un tableau : critère, ce que dit la règle, ce que contient la demande, conforme ou non, correction à apporter.\nSignalez ce que vous ne pouvez pas vérifier faute d'information. Ne concluez pas à l'acceptation : la décision appartient au service qui instruit."
  },
  {
    titre: "Expliquer un refus de prise en charge",
    thematique: "financement", public_cible: "entreprise",
    contexte: "Pour annoncer une mauvaise nouvelle clairement, et proposer une suite.",
    prompt: "Rédigez un message à une entreprise dont la demande de prise en charge a été refusée.\n\nMotif du refus, tel qu'il figure dans la décision : [coller]\nRègle concernée : [coller]\nSolutions possibles : [autre dispositif, nouveau dépôt avec correction, autre financeur]\n\nLe message, de 150 mots maximum, annonce la décision dès la première phrase, explique le motif en termes simples sans le déformer, indique ce que l'entreprise peut faire maintenant, et propose un échange.\nTon respectueux, sans excuse excessive ni reproche. Vouvoiement."
  },
  /* ---------- Compléments : parcours ---------- */
  {
    titre: "Expliquer la validation des acquis de l'expérience à un salarié",
    thematique: "parcours", public_cible: "salarie",
    contexte: "Pour un salarié expérimenté sans diplôme correspondant à son métier.",
    prompt: "À partir de la fiche officielle ci-dessous, expliquez la validation des acquis de l'expérience à un salarié qui exerce le métier de [métier] depuis [durée] et n'a pas le diplôme correspondant.\n\nFiche officielle à jour : [coller]\n\nExpliquez en 200 mots : à quoi cela sert, les grandes étapes, le temps à prévoir, l'aide dont il peut bénéficier, par où commencer.\nAjoutez trois questions pour l'aider à savoir si c'est le bon moment pour lui. Ton encourageant, sans promesse de réussite, vouvoiement. Rien qui ne figure dans la fiche."
  },
  {
    titre: "Aider un salarié à préparer son entretien de parcours professionnel",
    thematique: "parcours", public_cible: "salarie",
    contexte: "Pour que le salarié arrive à l'entretien avec des idées claires.",
    prompt: "Un salarié au poste de [métier], dans l'entreprise depuis [durée], va avoir un entretien consacré à son parcours professionnel.\n\nProposez-lui un guide de préparation d'une page : ce qu'il a appris depuis le dernier entretien, ce qu'il fait bien, ce qu'il aimerait faire davantage, les formations qui l'aideraient, les questions à poser à son employeur.\nPour chaque rubrique, deux exemples de phrases qu'il peut reprendre. Langage simple, vouvoiement, aucun terme juridique."
  },
  /* ---------- Compléments : transitions ---------- */
  {
    titre: "Trouver des usages de l'intelligence artificielle pour un métier",
    thematique: "transitions", public_cible: "entreprise",
    contexte: "Pour un dirigeant curieux mais sceptique : partir de ses tâches, pas de la technologie.",
    prompt: "Un dirigeant d'une entreprise de [nombre] salariés du secteur [secteur] se demande à quoi l'intelligence artificielle pourrait lui servir. Tâches qui lui prennent le plus de temps : [tâches].\n\nProposez cinq usages concrets et accessibles sans compétence technique, classés du plus simple au plus ambitieux. Pour chacun : la tâche concernée, ce que l'outil fait, ce que la personne doit toujours vérifier, le risque à connaître (données des clients, erreurs, confidentialité).\nTerminez par les trois compétences à développer dans l'équipe pour s'en servir correctement."
  },
  /* ---------- Compléments : écrits ---------- */
  {
    titre: "Inviter des entreprises à un webinaire ou à un atelier",
    thematique: "communication", public_cible: "entreprise",
    contexte: "Pour une invitation qui donne envie de venir, pas seulement une date.",
    prompt: "Rédigez une invitation à un événement destiné aux dirigeants de petites entreprises.\n\nThème : [thème]\nDate, heure, durée, lieu ou lien : [informations]\nCe que les participants sauront faire en sortant : [bénéfices]\nIntervenants : [intervenants]\n\nProposez : un objet de message de moins de huit mots, un texte de 100 mots maximum qui commence par le problème du dirigeant, les informations pratiques en liste, un appel à s'inscrire. Ajoutez une version courte de 40 mots pour un rappel la veille."
  },
  {
    titre: "Transformer un document en questions-réponses",
    thematique: "communication", public_cible: "entreprise",
    contexte: "Pour rendre une notice ou un guide plus facile à consulter.",
    prompt: "Transformez le document ci-dessous en une série de questions-réponses destinée à des dirigeants de petites entreprises.\n\n[coller le document]\n\nFormulez dix questions telles qu'un dirigeant les poserait, dans l'ordre où elles se posent. Réponses de trois phrases au plus, fidèles au document, avec le passage d'origine cité entre parenthèses.\nListez à la fin les questions qu'un dirigeant se poserait et auxquelles le document ne répond pas."
  },
  /* ---------- Compléments : rendez-vous ---------- */
  {
    titre: "Tirer un compte rendu d'une réunion enregistrée",
    thematique: "rendez-vous", public_cible: "interne", copilot: true,
    contexte: "Dans Copilot pour Teams, après une réunion dont la transcription est activée avec l'accord des participants.",
    prompt: "À partir de la transcription de cette réunion, rédigez un compte rendu d'une page.\n\nStructure : objet de la réunion en une phrase, décisions prises, actions à mener avec le responsable et l'échéance, points restés en suspens, date du prochain échange.\nN'attribuez une position à une personne que si elle l'a exprimée clairement. Signalez les passages où la transcription est ambiguë.\nProposez ensuite un message de trois lignes pour envoyer ce compte rendu aux participants."
  }
];
