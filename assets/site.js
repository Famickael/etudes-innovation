/* Portail Innovation : comportements communs à l'accueil et aux pages Démarche, Découverte, Actualités, Agenda, Modules.
   Recherche, indicateurs du bandeau, ouverture d'un outil, puces des étapes, listes et planning. */
(function () {
  "use strict";
  var racineHtml = document.documentElement, promesses = {};
  var corps = document.body;
  var R = corps.getAttribute("data-racine") || "";
  var page = corps.getAttribute("data-page") || "";
  var cfg = window.EI_PRESENCE || {};
  var mouvementReduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var TYPES = { atelier: "Atelier", webinaire: "Webinaire", echeance: "Échéance" };

  /* Outils connus hors de l'accueil (sur l'accueil, la liste vient des carreaux de la page). */
  /* Symbole de chaque module, tel que son bandeau l'affiche : le portail montre le même dessin, à la même taille,
     pendant l'ouverture, pour que le logo ne change pas de taille en arrivant dans le module. À tenir à jour avec le module. */
  var SYMBOLES = {
    eureka: { cadre: "0 0 40 22", dessin: '<g fill="none" stroke="#ffd400" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 2.6v10.2" stroke-width="4.2"/><path d="M20 19.2v.1" stroke-width="4.4"/><path d="M3 9h4.5M5 2.5l3.5 2.8M5 15.5l3.5-2.8M37 9h-4.5M35 2.5l-3.5 2.8M35 15.5l-3.5-2.8"/></g>' },
    certinno: { l: 17, h: 20, cadre: "0 0 24 28", dessin: '<g fill="none" stroke="#ffd400" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="8"/><path d="M8.4 10.2l2.5 2.5 4.8-5"/><path d="M7.6 16.8L6.4 26l5.6-3 5.6 3-1.2-9.2"/></g>' },
    horizon: { cadre: "0 0 40 22", dessin: '<path d="M13 15.5a7 7 0 0 1 14 0M3 15.5h34M11 20.5h18M20 1.8v2.8M10.6 5.6l2 2M29.4 5.6l-2 2" fill="none" stroke="#ffd400" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
    promptpedia: { cadre: "0 0 40 22", dessin: '<g transform="translate(2.4 -6.6) scale(.55)" fill="none" stroke="#ffd400" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 15l11 9-11 9"/><path d="M35 33h11"/><path d="M11 49c7-4 14-4 21 0 7-4 14-4 21 0"/></g>' },
    eclaireurs: { cadre: "0 0 40 22", dessin: '<g transform="translate(2.4 -6.6) scale(.55)" fill="none" stroke="#ffd400" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="17"/><path d="M39.5 24.5l-4.5 10.5-10.5 4.5 4.5-10.5z"/></g>' },
    glossaire: { cadre: "0 0 40 22", dessin: '<g transform="translate(2.4 -6.6) scale(.55)" fill="none" stroke="#ffd400" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 47l12-30 12 30"/><path d="M15.5 37h15"/><path d="M43 21h10"/><path d="M43 32h10"/><path d="M43 43h6"/></g>' }
  };
  var OUTILS = [
    { id: "sismo", nom: "Sismo", fonction: "Veille innovation", lien: "https://famickael.github.io/sismo/", logo: "assets/sismo.svg" },
    { id: "ei-studio", nom: "Studio", fonction: "Portefeuille de projets d'innovation", lien: "studio/", logo: "assets/ei-studio.svg" },
    { id: "eureka", nom: "Eurêka", fonction: "Appels à idées", lien: "eureka/", logo: "assets/eureka.svg?v=2" },
    { id: "certinno", nom: "CertInno", fonction: "Badges de l'innovation", lien: "certinno/", logo: "assets/certinno.svg" },
    { id: "horizon", nom: "Horizon", fonction: "Avenir des métiers d'Opco EP", lien: "horizon/", logo: "assets/horizon.svg" },
    { id: "promptpedia", nom: "Promptpédia", fonction: "Recueil de prompts", lien: "promptpedia/", logo: "assets/promptpedia.svg" },
    { id: "eclaireurs", nom: "Éclaireurs", fonction: "Pratiques des TPE-PME en transition", lien: "eclaireurs/", logo: "assets/eclaireurs.svg" },
    { id: "glossaire", nom: "Glossaire", fonction: "Les mots de l'innovation", lien: "glossaire/", logo: "assets/glossaire.svg" }
  ];
  var PAGES = [
    { titre: "Accueil", lien: "", texte: "portail méthode bienvenue" },
    { titre: "Démarche", lien: "demarche/", texte: "politique stratégie objectifs gouvernance comité innovation engagements rôles feuille de route" },
    { titre: "Actualités", lien: "actualites/", texte: "nouvelles actualité" },
    { titre: "Agenda", lien: "agenda/", texte: "rendez-vous planning dates ateliers webinaires" },
    { titre: "Découverte", lien: "decouverte/", texte: "découvrir parcours repères apprendre" },
    { titre: "Modules", lien: "modules/", texte: "tous les modules du portail" },
    { titre: "Tableau de bord", lien: "tableau-de-bord/", texte: "chiffres indicateurs statistiques usage fréquentation visites idées projets" }
  ];
  var FORMATIONS = [
    { titre: "Comprendre en moins de 5 minutes", lien: "decouverte/#introduction", texte: "introduction comprendre innovation créativité design projet innovant repères" },
    { titre: "L'innovation", lien: "decouverte/#innovation", texte: "approfondir idée invention valeur incertitude désirable faisable viable" },
    { titre: "La créativité", lien: "decouverte/#creativite", texte: "approfondir idées séance ouvrir resserrer analogie inversion et si" },
    { titre: "Le design", lien: "decouverte/#design", texte: "approfondir design thinking personnes prototype maquette tester" },
    { titre: "Le projet innovant", lien: "decouverte/#projet", texte: "approfondir projet hypothèse test problème décider gestion de projet participatif collaboratif agile" },
    { titre: "Sujets innovants", lien: "decouverte/#sujets", texte: "nature objet intensité incrémentale radicale rupture innovation métiers IA générative réalité virtuelle apprentissage en situation de travail entre pairs" },
    { titre: "La gamification", lien: "decouverte/#gamification", texte: "sujet innovant innovation métiers jeu ressorts badges jeu sérieux" },
    { titre: "L'apprentissage en situation de travail", lien: "decouverte/#situation-travail", texte: "sujet innovant innovation métiers apprendre en faisant poste tuteur temps de recul" },
    { titre: "L'IA générative au quotidien", lien: "decouverte/#ia-generative", texte: "sujet innovant intelligence artificielle assistant prompt demande vérifier données" },
    { titre: "La réalité virtuelle et la simulation", lien: "decouverte/#realite-virtuelle", texte: "sujet innovant casque immersion réalité augmentée simulateur geste" },
    { titre: "L'apprentissage entre pairs", lien: "decouverte/#entre-pairs", texte: "sujet innovant codéveloppement communauté de pratique binôme entraide" },
    { titre: "Le micro-apprentissage", lien: "decouverte/#micro-apprentissage", texte: "sujet innovant innovation métiers apprendre en quelques minutes, au moment où l'on en a besoin" },
    { titre: "Les parcours hybrides", lien: "decouverte/#parcours-hybrides", texte: "sujet innovant innovation métiers apprendre en mêlant la salle, la distance et le travail en entreprise" },
    { titre: "Les badges numériques", lien: "decouverte/#badges-numeriques", texte: "sujet innovant innovation métiers rendre visible une compétence, preuve à l'appui" },
    { titre: "Les parcours personnalisés", lien: "decouverte/#parcours-personnalises", texte: "sujet innovant innovation métiers adapter le contenu et le rythme à chaque personne" },
    { titre: "Le design de services", lien: "decouverte/#design-de-services", texte: "sujet innovant innovation métiers concevoir un service en partant de la personne qui l'utilise" },
    { titre: "Automatiser sans coder", lien: "decouverte/#automatiser-sans-coder", texte: "sujet innovant innovation métiers confier les tâches répétitives à des enchaînements automatiques" },
    { titre: "Les données pour décider", lien: "decouverte/#donnees-pour-decider", texte: "sujet innovant innovation métiers s'appuyer sur ses propres chiffres pour mieux agir" },
    { titre: "L'innovation frugale", lien: "decouverte/#innovation-frugale", texte: "sujet innovant innovation métiers faire mieux avec moins, grâce à des solutions simples" },
    { titre: "L'innovation ouverte", lien: "decouverte/#innovation-ouverte", texte: "sujet innovant innovation métiers innover à plusieurs, avec des partenaires extérieurs" },
    { titre: "Les tiers-lieux apprenants", lien: "decouverte/#tiers-lieux", texte: "sujet innovant innovation métiers travailler, apprendre et fabriquer ensemble, près de chez soi" }
  ];
  /* Place de chaque outil dans le processus d'innovation ; un outil inconnu va dans le bandeau « À chaque étape ». */
  var ETAPES = { sismo: ["1"], horizon: ["1"], eureka: ["2"], evalinno: ["3"], "ei-studio": ["4", "5"], certinno: ["0"], glossaire: ["0"], promptpedia: ["bande"], eclaireurs: ["bande"] };
  /* Définition courte de chaque module : affichée au survol dans le menu « Modules », pour aider à choisir. */
  var RESUMES = {
    sismo: "La veille quotidienne : innovations, connaissances et signaux du contexte, qualifiés et classés par thématique.",
    "ei-studio": "Le portefeuille des projets d'innovation et leur avancement, ouvert à tous.",
    eureka: "Les appels à idées : déposez une idée, soutenez celles des autres et suivez leur avancement.",
    certinno: "Les badges de l'innovation que chaque collaborateur peut obtenir, et la façon de les obtenir.",
    horizon: "L'avenir de chaque métier : perspectives d'emploi, transformation du travail et formations qui y mènent.",
    promptpedia: "Des prompts validés par l'équipe, classés par thématiques, pour bien utiliser l'IA.",
    eclaireurs: "Des pratiques et des témoignages de petites entreprises qui avancent dans leurs transitions.",
    glossaire: "Plus de 250 mots de l'innovation, de la formation et de l'OPCO, expliqués simplement.",
    evalinno: "En cours de conception : tester les hypothèses d'une idée avant d'engager un projet."
  };
  var NOTES = { "ei-studio@4": "Portefeuille de projets ouvert à tous" };

  function el(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function chemin(lien) { return /^https?:/.test(lien) ? lien : R + String(lien).replace(/^\.\//, ""); }
  function absolu(lien) { try { return new URL(lien, location.href).href; } catch (e) { return ""; } }
  function simplifier(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function vider(e) { while (e && e.firstChild) e.removeChild(e.firstChild); }
  function parId(id) { return document.getElementById(id); }

  /* ---------- Outils ---------- */
  function lireOutils() {
    var lis = document.querySelectorAll(".outils > .outil");
    if (!lis.length) return OUTILS.map(function (o) { return { id: o.id, nom: o.nom, fonction: o.fonction, lien: chemin(o.lien), logo: R + o.logo }; });
    return [].map.call(lis, function (li) {
      var c = li.querySelector(".carreau"), nom = li.querySelector(".nom"), nt = li.querySelector(".nom-texte"), img = li.querySelector(".symbole");
      var libelle = "";
      if (nt) libelle = nt.textContent;
      else if (nom) [].forEach.call(nom.childNodes, function (n) { if (n.nodeType === 3) libelle += n.textContent; });
      var f = li.querySelector(".fonction");
      return {
        id: li.getAttribute("data-outil") || "", nom: libelle.trim(), fonction: f ? f.textContent.trim() : "",
        lien: c && c.getAttribute("href") ? c.getAttribute("href") : "", logo: img ? img.getAttribute("src") : "",
        enCours: li.classList.contains("outil-en-cours"), masque: li.classList.contains("outil-masque"),
        bulle: li.querySelector(".bulle")
      };
    }).filter(function (o) { return o.id && o.nom && !o.masque; });
  }
  var outils = lireOutils();
  function outilParId(id) { for (var i = 0; i < outils.length; i++) if (outils[i].id === id) return outils[i]; return null; }
  function outilParLien(href) {
    for (var i = 0; i < outils.length; i++) {
      var o = outils[i];
      if (!o.lien || o.enCours) continue;
      var base = absolu(o.lien);
      if (base && (href === base || href.indexOf(base) === 0 && /[?#]/.test(href.charAt(base.length)))) return o;
    }
    return null;
  }

  /* Puces des étapes, tirées des carreaux de la page (donc du contenu publié en mode administrateur). */
  function rendrePuces() {
    var zones = document.querySelectorAll("[data-puces]");
    if (!zones.length || corps.classList.contains("en-edition")) return;
    outils = lireOutils();
    [].forEach.call(zones, vider);
    outils.forEach(function (o) {
      (ETAPES[o.id] || ["bande"]).forEach(function (etape) {
        var zone = document.querySelector('[data-puces="' + etape + '"]');
        if (!zone) return;
        var li = el("li", "puce-item"), p, idBulle = "bulle-puce-" + o.id + "-" + etape;
        if (o.enCours || !o.lien) p = el("span", "puce puce-en-cours");
        else { p = el("a", "puce"); p.setAttribute("href", o.lien); p.setAttribute("data-outil", o.id); }
        var img = el("img"); img.setAttribute("src", o.logo); img.setAttribute("alt", ""); img.width = 28; img.height = 28;
        var texte = el("span", "puce-texte");
        texte.appendChild(el("span", "puce-nom", o.nom));
        p.appendChild(img); p.appendChild(texte); li.appendChild(p);
        if (o.bulle) {
          var b = el("span", "bulle"); b.setAttribute("role", "tooltip"); b.id = idBulle;
          [].forEach.call(o.bulle.childNodes, function (n) { b.appendChild(n.cloneNode(true)); });
          p.setAttribute("aria-describedby", idBulle);
          li.appendChild(b);
        }
        zone.appendChild(li);
      });
    });
    var nb = parId("nb-outils");
    if (nb) nb.textContent = outils.filter(function (o) { return !o.enCours; }).length;
  }
  if (page === "accueil") {
    rendrePuces();
    var liste = document.querySelector(".outils"), attente = 0;
    var relancer = function () { cancelAnimationFrame(attente); attente = requestAnimationFrame(rendrePuces); };
    if (liste && window.MutationObserver) {
      new MutationObserver(relancer).observe(liste, { childList: true, subtree: true, characterData: true, attributes: true });
      new MutationObserver(relancer).observe(corps, { attributes: true, attributeFilter: ["class"] });
    }
  }

  /* ---------- Ouverture d'un outil et passage d'une page à l'autre ---------- */
  var racineAbsolue = absolu(R || "./");
  var pagesPortail = PAGES.map(function (p) { return racineAbsolue + p.lien; });
  var emplacementOutil = document.querySelector(".marque-outil");

  function ouvrirOutil(o, href) {
    if (emplacementOutil) {
      vider(emplacementOutil);
      var symbole = SYMBOLES[o.id];
      emplacementOutil.classList.toggle("avec-symbole", !!symbole);
      if (symbole) {
        var dessin = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        dessin.setAttribute("viewBox", symbole.cadre); dessin.setAttribute("aria-hidden", "true");
        if (symbole.l) { dessin.style.width = symbole.l + "px"; dessin.style.height = symbole.h + "px"; } /* taille propre au module, comme dans son bandeau */
        dessin.innerHTML = symbole.dessin; /* constante de ce fichier, jamais une donnée */
        emplacementOutil.appendChild(dessin);
      } else if (o.logo) { var img = el("img"); img.setAttribute("src", o.logo); img.setAttribute("alt", ""); emplacementOutil.appendChild(img); }
      emplacementOutil.appendChild(el("span", null, o.nom));
    }
    corps.classList.add("ouverture");
    try { sessionStorage.setItem("ei-portail-ouverture", String(Date.now())); } catch (e) {}
    setTimeout(function () { location.href = href; }, 820);
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (corps.classList.contains("en-edition") || corps.classList.contains("ouverture") || corps.classList.contains("transit")) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var href = a.href, sansAncre = href.split("#")[0];
    if (!/^https?:/.test(href)) return;
    if (sansAncre === location.href.split("#")[0]) return; /* ancre de la page courante */
    var o = outilParLien(href) || (a.getAttribute("data-outil") && outilParId(a.getAttribute("data-outil")));
    if (o && !o.enCours) {
      if (mouvementReduit) return;
      e.preventDefault(); ouvrirOutil(o, href);
    } else if (pagesPortail.indexOf(sansAncre) >= 0 || pagesPortail.indexOf(sansAncre.replace(/index\.html$/, "")) >= 0) {
      if (mouvementReduit) return;
      e.preventDefault(); corps.classList.add("transit");
      if (a.classList.contains("marque")) { a.classList.add("allume"); try { sessionStorage.setItem("ei-portail-ampoule", String(Date.now())); } catch (e2) {} } /* retour à l'accueil : l'ampoule s'allume et le reste à l'arrivée */
      glisserPilule(sansAncre.replace(/index\.html$/, ""));
      setTimeout(function () { location.href = href; }, 340);
    }
  });
  window.addEventListener("pageshow", function () { corps.classList.remove("ouverture", "transit"); var mq = document.querySelector(".marque.allume"); if (mq) mq.classList.remove("allume"); if (bandeau0) bandeau0.classList.remove("mega-ouvert"); reposerPilule(); });
  /* Ampoule arrivée allumée : elle s'éteint dès que le curseur n'est plus sur le logo (ou tout de suite sans souris). */
  (function () {
    var h = document.documentElement, mq = document.querySelector(".marque");
    if (!h.classList.contains("ampoule-allumee")) return;
    function eteindre() { h.classList.remove("ampoule-allumee"); document.removeEventListener("mousemove", verifier); }
    function verifier() { if (!mq || !mq.matches(":hover")) eteindre(); }
    if (!mq || (window.matchMedia && window.matchMedia("(hover: none)").matches)) { setTimeout(eteindre, 1200); return; }
    mq.addEventListener("mouseleave", eteindre);
    document.addEventListener("mousemove", verifier);
    window.addEventListener("pagehide", eteindre);
  })();
  var bandeau0 = document.querySelector(".entete");

  /* ---------- Menu : la pilule marine glisse d'une rubrique à l'autre ---------- */
  var listeMenu = document.querySelector(".menu ul"), pilule = null, lienCourant = null;
  function placerPilule(a) {
    if (!pilule) return;
    if (!a) { pilule.style.opacity = "0"; return; }
    pilule.style.width = a.offsetWidth + "px";
    pilule.style.transform = "translateX(" + a.offsetLeft + "px)";
    pilule.style.opacity = "1";
  }
  function reposerPilule() {
    if (!pilule) return;
    [].forEach.call(listeMenu.querySelectorAll(".vise, .quitte"), function (a) { a.classList.remove("vise", "quitte"); });
    placerPilule(lienCourant);
  }
  function glisserPilule(adresse) {
    if (!pilule) return;
    var cible = null;
    [].forEach.call(listeMenu.querySelectorAll("a[href]"), function (a) { if (a.href.split("#")[0].replace(/index\.html$/, "") === adresse) cible = a; });
    if (lienCourant && lienCourant !== cible) lienCourant.classList.add("quitte");
    if (!cible) { pilule.style.opacity = "0"; return; }
    if (!lienCourant) { /* depuis l'accueil : la pilule naît sur la rubrique visée */
      pilule.classList.remove("animee"); placerPilule(cible); pilule.style.opacity = "0";
      void pilule.offsetWidth; pilule.classList.add("animee");
    }
    cible.classList.add("vise");
    placerPilule(cible);
  }
  if (listeMenu && bandeau0) {
    pilule = el("li", "menu-pilule"); pilule.setAttribute("aria-hidden", "true");
    listeMenu.appendChild(pilule);
    lienCourant = listeMenu.querySelector('a[aria-current="page"]');
    placerPilule(lienCourant);
    bandeau0.classList.add("pilule-prete");
    requestAnimationFrame(function () { requestAnimationFrame(function () { pilule.classList.add("animee"); }); });
    window.addEventListener("resize", reposerPilule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reposerPilule);
  }

  /* Largeurs du bandeau, notées une fois les polices prêtes : amorce.js les réserve à la page suivante,
     pour que rien ne bouge dans le bandeau pendant le chargement. */
  function noterBandeau() {
    try {
      var m = document.getElementById("marque"), liens = listeMenu ? listeMenu.querySelectorAll("a") : [];
      if (!m || !bandeau0 || corps.classList.contains("en-edition") || corps.classList.contains("ouverture")) return;
      var cpt = document.querySelector(".compteurs");
      var l = { ecran: window.innerWidth, marque: m.getBoundingClientRect().width, compteurs: cpt ? cpt.scrollWidth : 0, liens: [].map.call(liens, function (a) { return a.getBoundingClientRect().width; }) };
      if (l.marque > 0) sessionStorage.setItem("ei-portail-bandeau2", JSON.stringify(l));
    } catch (e) {}
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(noterBandeau, 60); });
  window.addEventListener("resize", function () {
    ["--l-marque", "--l-compteurs", "--l-m1", "--l-m2", "--l-m3", "--l-m4", "--l-m5"].forEach(function (v) { racineHtml.style.removeProperty(v); });
    setTimeout(noterBandeau, 200);
  });

  /* ---------- Écran squelette : les éléments grisés laissent place au contenu une fois la page prête ---------- */
  if (racineHtml.classList.contains("squelette")) {
    /* Le grisé reste jusqu'à ce que tout soit prêt (page, polices, actualités, agenda), puis le contenu
       se révèle en une fois, du haut vers le bas : chaque élément attend selon sa hauteur à l'écran. */
    var debutSquelette = Date.now(), reveleSquelette = false, finSquelette = function () {
      if (reveleSquelette) return; reveleSquelette = true;
      setTimeout(function () {
        var h = window.innerHeight || 800, retardes = [];
        [].forEach.call(document.querySelectorAll("main *"), function (e) {
          var haut = e.getBoundingClientRect().top;
          if (haut > h * 1.2) return;
          e.style.transitionDelay = Math.round(Math.max(0, Math.min(1, haut / h)) * 520) + "ms"; retardes.push(e);
        });
        racineHtml.classList.add("squelette-fin"); racineHtml.classList.remove("squelette");
        setTimeout(function () {
          racineHtml.classList.remove("squelette-fin", "arrive");
          retardes.forEach(function (e) { e.style.transitionDelay = ""; });
        }, 950);
      }, Math.max(0, 650 - (Date.now() - debutSquelette)));
    };
    var pretSquelette = function () {
      var attentes = Object.keys(promesses).map(function (c) { return promesses[c].catch(function () {}); });
      if (document.fonts && document.fonts.ready) attentes.push(document.fonts.ready);
      Promise.all(attentes).then(function () { requestAnimationFrame(finSquelette); }, finSquelette);
    };
    if (document.readyState === "complete") pretSquelette(); else window.addEventListener("load", pretSquelette);
    setTimeout(finSquelette, 2500);
    setTimeout(function () { racineHtml.classList.remove("squelette"); }, 4000);
  }

  /* ---------- Menu « Modules » : panneau des étapes et de leurs modules ---------- */
  var lienModules = document.querySelector('.menu a[href$="modules/"]'), bandeau = document.querySelector(".entete");
  if (lienModules && bandeau) {
    var NOMS_ETAPES = [["0", "Découvrir"], ["1", "Identifier les opportunités"], ["2", "Créer des concepts"], ["3", "Valider les concepts"], ["4", "Développer les solutions"], ["5", "Déployer les solutions"], ["bande", "À chaque étape"]];
    var ILLUSTRATIONS = { "0": "innovation", "1": "etape-identifier", "2": "etape-concevoir", "3": "etape-valider", "4": "etape-developper", "5": "etape-deployer", bande: "projet" };
    var mega = el("div", "mega"), listeEtapes = el("ol", "mega-etapes"), tousModules = lireOutils().concat(outilParId("evalinno") ? [] : [{ id: "evalinno", nom: "Evalinno", fonction: "Test des hypothèses", enCours: true }]);
    mega.id = "mega-modules";
    NOMS_ETAPES.forEach(function (e) {
      var li = el("li", "mega-etape"), tete = el("div", "mega-tete"), ul = el("ul", "mega-modules");
      tete.appendChild(el("span", "mega-numero", e[0] === "bande" ? "+" : e[0])); tete.appendChild(el("span", "mega-trait"));
      /* l'illustration de l'étape, la même que sur la page Découverte, en petit */
      var illus = el("img", "mega-image"); illus.setAttribute("src", R + "assets/illustrations/" + ILLUSTRATIONS[e[0]] + ".svg"); illus.setAttribute("alt", ""); illus.width = 640; illus.height = 400; illus.setAttribute("loading", "lazy");
      li.appendChild(illus); li.appendChild(tete); li.appendChild(el("h3", null, e[1]));
      tousModules.forEach(function (o) {
        if (o.masque || (ETAPES[o.id] || ["bande"]).indexOf(e[0]) < 0) return;
        var item = el("li"), lien = el(o.enCours || !o.lien ? "span" : "a", "mega-module" + (o.enCours || !o.lien ? " mega-module-inactif" : ""));
        if (lien.tagName === "A") { lien.setAttribute("href", o.lien); lien.setAttribute("data-outil", o.id); }
        if (o.logo) { var im = el("img"); im.setAttribute("src", o.logo); im.setAttribute("alt", ""); lien.appendChild(im); }
        lien.appendChild(el("span", null, o.nom + (o.enCours ? " (en cours)" : "")));
        item.appendChild(lien);
        if (RESUMES[o.id]) {
          var def = el("span", "bulle"), idDef = "bulle-mega-" + o.id + "-" + e[0];
          def.setAttribute("role", "tooltip"); def.id = idDef;
          if (o.fonction) def.appendChild(el("strong", null, o.fonction));
          def.appendChild(document.createTextNode(RESUMES[o.id]));
          lien.setAttribute("aria-describedby", idDef); if (lien.tagName !== "A") lien.setAttribute("tabindex", "0");
          item.appendChild(def);
        }
        ul.appendChild(item);
      });
      li.appendChild(ul); listeEtapes.appendChild(li);
    });
    mega.appendChild(listeEtapes);
    var piedMega = el("p", "mega-pied"), tous = el("a", "lien-suite", "Tous les modules ");
    tous.setAttribute("href", lienModules.getAttribute("href"));
    var fl = document.createElementNS("http://www.w3.org/2000/svg", "svg"), flc = document.createElementNS("http://www.w3.org/2000/svg", "path");
    fl.setAttribute("viewBox", "0 0 24 24"); fl.setAttribute("aria-hidden", "true"); flc.setAttribute("d", "M5 12h14M13 6l6 6-6 6"); fl.appendChild(flc); tous.appendChild(fl); piedMega.appendChild(tous); mega.appendChild(piedMega);
    bandeau.appendChild(mega);
    lienModules.setAttribute("aria-haspopup", "true"); lienModules.setAttribute("aria-controls", "mega-modules");
    var delaiMega = null, ouvrirMega = function (oui) {
      clearTimeout(delaiMega);
      delaiMega = setTimeout(function () { bandeau.classList.toggle("mega-ouvert", oui); lienModules.setAttribute("aria-expanded", oui ? "true" : "false"); }, oui ? 80 : 220);
    };
    [lienModules, mega].forEach(function (z) {
      z.addEventListener("mouseenter", function () { ouvrirMega(true); });
      z.addEventListener("mouseleave", function () { ouvrirMega(false); });
      z.addEventListener("focusin", function () { ouvrirMega(true); });
      z.addEventListener("focusout", function () { ouvrirMega(false); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { clearTimeout(delaiMega); bandeau.classList.remove("mega-ouvert"); } });
  }

  /* ---------- Bouton flottant « Eurêka ! » (nos appels à idées), en bas à droite de l'accueil seulement (pas en mode administrateur) ---------- */
  (function () {
    if (corps.getAttribute("data-page") !== "accueil") return;
    var eureka = outilParId("eureka"); if (!eureka || !eureka.lien || eureka.enCours) return;
    var b = el("a", "flottant"), NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    b.setAttribute("href", eureka.lien); b.setAttribute("data-outil", "eureka");
    /* « Eurêka » suivi du point d'exclamation à rayons : le motif du logo du module */
    svg.setAttribute("viewBox", "0 0 40 22"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "motif-eureka");
    [["M20 2.6v10.2", "4.2"], ["M20 19.2v.1", "4.4"], ["M5 15.5l3.5-2.8M35 15.5l-3.5-2.8", "3", "rayon r1"], ["M3 9h4.5M37 9h-4.5", "3", "rayon r2"], ["M5 2.5l3.5 2.8M35 2.5l-3.5 2.8", "3", "rayon r3"]].forEach(function (d) {
      var c = document.createElementNS(NS, "path"); c.setAttribute("d", d[0]); c.setAttribute("stroke-width", d[1]); if (d[2]) c.setAttribute("class", d[2]); svg.appendChild(c);
    });
    b.setAttribute("aria-label", "Eurêka, nos appels à idées");
    b.appendChild(el("span", null, "Eurêka")); b.appendChild(svg);
    corps.appendChild(b);
  })();

  /* ---------- Menu du bandeau sur petit écran ---------- */
  var boutonMenu = document.querySelector(".menu-bouton"), entete = document.querySelector(".entete");
  if (boutonMenu && entete) {
    var basculerMenu = function (ouvert) {
      entete.classList.toggle("menu-ouvert", ouvert);
      boutonMenu.setAttribute("aria-expanded", ouvert ? "true" : "false");
    };
    boutonMenu.addEventListener("click", function () { basculerMenu(!entete.classList.contains("menu-ouvert")); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".menu, .menu-bouton")) basculerMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") basculerMenu(false); });
  }

  /* ---------- Accueil : le bloc du logo est carré sur le bloc marine, puis s'arrondit au défilement ---------- */
  var marque = parId("marque"), feuille = document.querySelector(".feuille");
  if (page === "accueil" && marque && feuille) {
    var rayonPlein = parseFloat(getComputedStyle(marque).borderBottomLeftRadius) || 20, departFeuille = null, enAttente = false;
    var arrondir = function () {
      enAttente = false;
      if (corps.classList.contains("en-edition")) { marque.style.removeProperty("--rayon-marque"); return; }
      var bas = marque.getBoundingClientRect().bottom, haut = feuille.getBoundingClientRect().top;
      if (departFeuille === null || window.scrollY === 0) departFeuille = Math.max(haut + window.scrollY, bas + 1);
      /* 0 en haut de page, 1 quand la partie claire arrive sous le bandeau */
      var part = Math.min(1, Math.max(0, 1 - (haut - bas) / (departFeuille - bas)));
      marque.style.setProperty("--rayon-marque", (rayonPlein * part).toFixed(1) + "px");
    };
    var demander = function () { if (!enAttente) { enAttente = true; requestAnimationFrame(arrondir); } };
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", function () { departFeuille = null; demander(); });
    arrondir();
  }

  /* ---------- Données ---------- */

  function charger(nom) {
    if (!promesses[nom]) {
      promesses[nom] = fetch(R + "data/" + nom + ".json", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error(nom + " " + r.status);
        return r.json();
      });
    }
    return promesses[nom];
  }
  function dateLocale(iso) { var p = String(iso).split("-"); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function moisAnnee(iso) { var d = dateLocale(iso), m = MOIS[d.getMonth()]; return m.charAt(0).toUpperCase() + m.slice(1) + " " + d.getFullYear(); }
  function aujourdhui() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function carteActu(a, une, format) {
    var o = outilParId(a.outil), lien = a.lien ? chemin(a.lien) : R + "actualites/";
    var c = el("a", "actu" + (une ? " actu-une" : "") + (format ? " actu-" + format : "")); c.setAttribute("href", lien);
    if (/^https?:/.test(a.lien || "") && !o) { c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener"); }
    if (o) c.setAttribute("data-outil", o.id);
    if (a.id) c.setAttribute("data-mesure", "actu:" + a.id);
    var v = el("span", "actu-visuel");
    if (a.image && /^[a-z0-9_\/.-]+\.(png|jpe?g|webp|svg)$/i.test(a.image) && a.image.indexOf("..") < 0) {
      var photo = el("img"); photo.setAttribute("src", R + a.image); photo.setAttribute("alt", a.imageAlt || ""); v.appendChild(photo);
      v.className += a.imageLogo ? " actu-visuel-logo" : " actu-visuel-photo";
      /* cadrage : le point de la photo qui reste visible quand elle est rognée, en pourcentages (« 50% 30% ») */
      if (/^\d{1,3}% \d{1,3}%$/.test(a.cadrage || "")) photo.style.objectPosition = a.cadrage;
    } else if (o && o.logo) { var img = el("img"); img.setAttribute("src", o.logo); img.setAttribute("alt", ""); v.appendChild(img); }
    var corpsCarte = el("span", "actu-corps");
    var etiquettes = el("span", "actu-etiquettes");
    etiquettes.appendChild(el("span", "etiquette" + (une ? " etiquette-jaune" : ""), a.etiquette || a.categorie));
    if (a.region) etiquettes.appendChild(el("span", "etiquette etiquette-region", a.region));
    corpsCarte.appendChild(etiquettes);
    corpsCarte.appendChild(el("span", "actu-titre", a.titre));
    corpsCarte.appendChild(el("span", "actu-resume", a.resume));
    corpsCarte.appendChild(el("span", "actu-date", moisAnnee(a.date)));
    c.appendChild(v); c.appendChild(corpsCarte);
    return c;
  }
  function ligneRdv(ev) {
    var d = dateLocale(ev.date), li = el("li", "rdv-item type-" + ev.type);
    var date = el("span", "rdv-date");
    date.appendChild(el("span", "rdv-jour", ("0" + d.getDate()).slice(-2)));
    date.appendChild(el("span", "rdv-mois", MOIS_COURT[d.getMonth()]));
    var t = el("span", "rdv-texte"), titre;
    if (ev.lien) { titre = el("a", "rdv-titre", ev.titre); titre.setAttribute("href", chemin(ev.lien)); titre.setAttribute("data-mesure", "rdv:" + ev.date + "-" + simplifier(ev.titre).replace(/[^a-z0-9]+/g, "-").slice(0, 60)); }
    else titre = el("span", "rdv-titre", ev.titre);
    t.appendChild(titre); t.appendChild(el("span", "rdv-detail", ev.detail || TYPES[ev.type] || ""));
    li.appendChild(date); li.appendChild(t);
    return li;
  }
  function aVenir(evenements) {
    var jour = aujourdhui();
    return evenements.filter(function (e) { return dateLocale(e.date) >= jour; })
      .sort(function (a, b) { return dateLocale(a.date) - dateLocale(b.date); });
  }
  function remplirRdv(cible, evenements, max) {
    if (!cible) return;
    vider(cible);
    var suite = aVenir(evenements).slice(0, max);
    if (!suite.length) cible.appendChild(el("li", "rdv-vide", "Aucun rendez-vous à venir pour le moment."));
    suite.forEach(function (e) { cible.appendChild(ligneRdv(e)); });
  }
  function noteExemple(d) { var n = parId("note-agenda"); if (n) n.hidden = !d.exemple; }

  /* ---------- Compteurs du bandeau : dernières valeurs connues, pour que rien ne bouge d'une page à l'autre ---------- */
  var memoire = {};
  try { memoire = JSON.parse(sessionStorage.getItem("ei-portail-compteurs") || "{}") || {}; } catch (e) { memoire = {}; }
  function retenir(cle, valeurVue) {
    if (memoire[cle] !== String(valeurVue)) { racineHtml.style.removeProperty("--l-compteurs"); setTimeout(noterBandeau, 80); }
    memoire[cle] = String(valeurVue); try { sessionStorage.setItem("ei-portail-compteurs", JSON.stringify(memoire)); } catch (e) {} }
  ["nb-projets", "projets-en-cours", "projets-realises", "projets-a-l-etude", "nb-utilisateurs"].forEach(function (id) {
    var e = parId(id); if (e && /^\d{1,4}$/.test(memoire[id] || "")) e.textContent = memoire[id];
  });

  /* ---------- Accueil : cinq dernières actualités, quatre prochains rendez-vous ---------- */
  if (page === "accueil") {
    charger("actualites").then(function (d) {
      var zone = parId("actus-accueil"); if (!zone) return;
      vider(zone);
      /* une grande actualité, deux moyennes avec leur image, trois petites */
      d.actualites.slice(0, 6).forEach(function (a, i) { zone.appendChild(carteActu(a, i === 0, i === 0 ? "" : i < 3 ? "moyenne" : "petite")); });
    }).catch(function () {});
    charger("agenda").then(function (d) { remplirRdv(parId("rdv-accueil"), d.evenements, 4); noteExemple(d); }).catch(function () {});
    /* Appels ouverts : ceux que l'équipe a publiés dans la base (table eureka_appels) ; à défaut, les exemples de data/appels.json.
       Celui qui se termine le plus tôt vient en premier. */
    var jourJ = (function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); })();
    var appelsBase = cfg.supabaseUrl && cfg.supabaseKey
      ? fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/eureka_appels?select=id,titre,ouverture,echeance&order=echeance.asc&limit=200", { headers: { apikey: cfg.supabaseKey, Accept: "application/json" }, cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error("appels"); return r.json(); })
          .then(function (l) { if (!Array.isArray(l) || !l.length) throw new Error("aucun appel"); return { appels: l }; })
      : Promise.reject(new Error("base non raccordée"));
    appelsBase.catch(function () { return charger("appels"); }).then(function (d) {
      var liste = parId("appels-accueil"); if (!liste) return;
      var ouverts = (d.appels || []).filter(function (ap) {
        return ap && typeof ap.titre === "string" && /^20\d{2}-\d{2}-\d{2}$/.test(ap.echeance || "") && ap.echeance >= jourJ && (!ap.ouverture || ap.ouverture <= jourJ);
      }).sort(function (x, y) { return x.echeance < y.echeance ? -1 : x.echeance > y.echeance ? 1 : 0; });
      if (!ouverts.length) return;
      vider(liste);
      /* dit une fois, en gris au-dessus des dates : chaque appel est ouvert jusqu'à la date affichée */
      liste.appendChild(el("li", "appels-legende", "Jusqu'au"));
      ouverts.slice(0, 3).forEach(function (ap) {
        if (!/^[a-z0-9-]+$/.test(ap.id || "")) return;
        var li = el("li", "appel-item rdv-item"), lien = el("a", "appel-lien"), date = el("span", "rdv-date"), texte = el("span", "appel-texte"), fin = dateLocale(ap.echeance);
        lien.setAttribute("href", R + "eureka/#" + ap.id); lien.setAttribute("data-outil", "eureka");
        /* l'échéance de l'appel, dans le même cartouche que les dates de l'agenda */
        date.appendChild(el("span", "rdv-jour", ("0" + fin.getDate()).slice(-2))); date.appendChild(el("span", "rdv-mois", MOIS_COURT[fin.getMonth()]));
        texte.appendChild(el("span", "appel-titre", ap.titre));
        lien.appendChild(date); lien.appendChild(texte); li.appendChild(lien); liste.appendChild(li);
      });
    }).catch(function () {});

    /* Sur grand écran, une rangée défile de gauche à droite avec deux flèches placées dans l'en-tête de sa section */
    var defiler = function (piste, enTete, carteSel, avantNom, apresNom) {
      if (!piste || !enTete) return;
      var boite = el("div", "defile"), fleche = function (sens, nom, trace) {
        var b = el("button", "bouton-rond"); b.type = "button"; b.setAttribute("aria-label", nom);
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), ch = document.createElementNS("http://www.w3.org/2000/svg", "path");
        svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); ch.setAttribute("d", trace); svg.appendChild(ch); b.appendChild(svg);
        b.addEventListener("click", function () {
          var carte = piste.querySelector(carteSel), ecart = parseFloat(getComputedStyle(piste).columnGap) || 16;
          var pas = carte ? carte.getBoundingClientRect().width + ecart : 300;
          piste.scrollBy({ left: sens * pas, behavior: mouvementReduit ? "auto" : "smooth" });
        });
        boite.appendChild(b); return b;
      };
      var avant = fleche(-1, avantNom, "M15 5l-7 7 7 7"), apres = fleche(1, apresNom, "M9 5l7 7-7 7");
      var etatFleches = function () { avant.disabled = piste.scrollLeft < 4; apres.disabled = piste.scrollLeft > piste.scrollWidth - piste.clientWidth - 4; };
      piste.addEventListener("scroll", etatFleches, { passive: true }); window.addEventListener("resize", etatFleches);
      enTete.appendChild(boite); etatFleches();
    };
    defiler(document.querySelector(".methode .etapes"), document.querySelector(".methode .titre-section"), ".etape", "Étapes précédentes", "Étapes suivantes");
    defiler(document.querySelector(".formations .sujets-piste"), document.querySelector(".formations .titre-section"), ".parcours", "Sujets innovants précédents", "Sujets innovants suivants");
  }

  /* ---------- Page Actualités : filtres et pagination ---------- */
  if (page === "actualites") {
    var PAR_PAGE = 9, RUBRIQUES = ["Toutes", "Modules", "Projets", "Métiers", "Compétences", "Événements"];
    var rubrique = "Toutes", region = "", numero = 1;
    charger("actualites").then(function (d) {
      var filtres = parId("filtres-actus"), grille = parId("actus-grille"), vide = parId("actus-vide"), pages = parId("actus-pages");
      function afficher() {
        var liste = d.actualites.filter(function (a) { return (rubrique === "Toutes" || a.categorie === rubrique) && (!region || a.region === region); });
        var nbPages = Math.max(1, Math.ceil(liste.length / PAR_PAGE));
        numero = Math.min(numero, nbPages);
        vider(grille);
        liste.slice((numero - 1) * PAR_PAGE, numero * PAR_PAGE).forEach(function (a) {
          var li = el("li"); li.appendChild(carteActu(a, false)); grille.appendChild(li);
        });
        vide.hidden = liste.length > 0;
        vider(pages); pages.hidden = nbPages < 2;
        for (var i = 1; i <= nbPages && nbPages > 1; i++) {
          var b = el("button", null, String(i)); b.type = "button"; b.setAttribute("aria-label", "Page " + i);
          if (i === numero) b.setAttribute("aria-current", "page");
          b.addEventListener("click", (function (n) { return function () { numero = n; afficher(); window.scrollTo({ top: 0, behavior: mouvementReduit ? "auto" : "smooth" }); }; })(i));
          pages.appendChild(b);
        }
        [].forEach.call(filtres.children, function (b) { b.setAttribute("aria-pressed", b.textContent === rubrique ? "true" : "false"); });
        if (filtresRegions) [].forEach.call(filtresRegions.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", (b.getAttribute("data-region") || "") === region ? "true" : "false"); });
      }
      /* Régions : seules celles qui ont au moins une actualité sont proposées. */
      var filtresRegions = parId("filtres-regions"), regions = [];
      d.actualites.forEach(function (a) { if (a.region && regions.indexOf(a.region) < 0) regions.push(a.region); });
      regions.sort(function (x, y) { return x.localeCompare(y, "fr"); });
      if (filtresRegions && regions.length) {
        filtresRegions.hidden = false;
        [""].concat(regions).forEach(function (r) {
          var b = el("button", "filtre filtre-region", r || "Toutes les régions"); b.type = "button"; b.setAttribute("data-region", r);
          b.addEventListener("click", function () { region = r; numero = 1; afficher(); });
          filtresRegions.appendChild(b);
        });
      }
      RUBRIQUES.forEach(function (r) {
        var b = el("button", "filtre", r); b.type = "button";
        b.addEventListener("click", function () { rubrique = r; numero = 1; afficher(); });
        filtres.appendChild(b);
      });
      afficher();
    }).catch(function () { var v = parId("actus-vide"); if (v) { v.textContent = "Les actualités n'ont pas pu être chargées."; v.hidden = false; } });
  }

  /* ---------- Page Agenda : planning du mois ou liste ---------- */
  if (page === "agenda") {
    charger("agenda").then(function (d) {
      var evenements = d.evenements.slice().sort(function (a, b) { return dateLocale(a.date) - dateLocale(b.date); });
      var titre = parId("planning-mois"), zone = parId("planning-corps");
      var bMois = parId("vue-mois"), bListe = parId("vue-liste"), vue = "mois";
      var depart = aVenir(evenements)[0], ref = depart ? dateLocale(depart.date) : aujourdhui();
      var annee = ref.getFullYear(), mois = ref.getMonth();
      function duJour(a, m, j) { return evenements.filter(function (e) { var x = dateLocale(e.date); return x.getFullYear() === a && x.getMonth() === m && x.getDate() === j; }); }
      function puce(e) {
        var p = e.lien ? el("a", "evt type-" + e.type, e.titre) : el("span", "evt type-" + e.type, e.titre);
        if (e.lien) p.setAttribute("href", chemin(e.lien));
        p.title = e.detail || "";
        return p;
      }
      function vueMois() {
        var t = el("table", "mois"), tete = el("thead"), ligne = el("tr");
        ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven."].forEach(function (j) { var th = el("th", null, j); th.scope = "col"; ligne.appendChild(th); });
        tete.appendChild(ligne); t.appendChild(tete);
        var c = el("tbody"), premier = new Date(annee, mois, 1), decalage = (premier.getDay() + 6) % 7;
        var lundi = new Date(annee, mois, 1 - decalage), fin = new Date(annee, mois + 1, 0), jour = aujourdhui();
        while (lundi <= fin) {
          var tr = el("tr"), dansMois = false;
          for (var i = 0; i < 5; i++) {
            var x = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + i), td = el("td");
            var ici = x.getMonth() === mois;
            if (ici) dansMois = true; else td.className = "hors-mois";
            if (x.getTime() === jour.getTime()) td.classList.add("aujourdhui");
            td.appendChild(el("span", "jour-numero", String(x.getDate())));
            duJour(x.getFullYear(), x.getMonth(), x.getDate()).forEach(function (e) { td.appendChild(puce(e)); });
            tr.appendChild(td);
          }
          if (dansMois) c.appendChild(tr);
          lundi = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + 7);
        }
        t.appendChild(c);
        return t;
      }
      function vueListe() {
        var ul = el("ul", "planning-liste");
        var duMois = evenements.filter(function (e) { var x = dateLocale(e.date); return x.getFullYear() === annee && x.getMonth() === mois; });
        if (!duMois.length) ul.appendChild(el("li", "rdv-vide", "Aucun rendez-vous ce mois-ci."));
        duMois.forEach(function (e) { ul.appendChild(ligneRdv(e)); });
        return ul;
      }
      function afficher() {
        titre.textContent = MOIS[mois].charAt(0).toUpperCase() + MOIS[mois].slice(1) + " " + annee;
        vider(zone); zone.appendChild(vue === "mois" ? vueMois() : vueListe());
        bMois.setAttribute("aria-pressed", vue === "mois" ? "true" : "false");
        bListe.setAttribute("aria-pressed", vue === "liste" ? "true" : "false");
      }
      function decaler(n) { var x = new Date(annee, mois + n, 1); annee = x.getFullYear(); mois = x.getMonth(); afficher(); }
      parId("mois-precedent").addEventListener("click", function () { decaler(-1); });
      parId("mois-suivant").addEventListener("click", function () { decaler(1); });
      bMois.addEventListener("click", function () { vue = "mois"; afficher(); });
      bListe.addEventListener("click", function () { vue = "liste"; afficher(); });
      afficher();
      remplirRdv(parId("rdv-prochains"), evenements, 6);
      noteExemple(d);
    }).catch(function () {
      var z = parId("planning-corps"); if (z) z.appendChild(el("p", "vide", "L'agenda n'a pas pu être chargé."));
    });
  }

  /* ---------- Formation : avancement gardé sur l'appareil ---------- */
  var CLE_FORMATION = "ei-portail-formation";
  function lireAvancement() { try { return JSON.parse(localStorage.getItem(CLE_FORMATION) || "{}") || {}; } catch (e) { return {}; } }
  function ecrireAvancement(a) { try { localStorage.setItem(CLE_FORMATION, JSON.stringify(a)); } catch (e) {} }
  function reperesPublies() {
    try {
      var c = JSON.parse(localStorage.getItem("ei-portail-contenu") || "null");
      var items = c && c.data && c.data.reperes && c.data.reperes.items;
      return items && items.length ? items : null;
    } catch (e) { return null; }
  }
  function faites(id, total) {
    return (lireAvancement()[id] || []).filter(function (i) { return i < total; });
  }
  function majParcours() {
    [].forEach.call(document.querySelectorAll("[data-parcours]"), function (carte) {
      var id = carte.getAttribute("data-parcours"), total = Number(carte.getAttribute("data-total")) || 0;
      var n = faites(id, total).length, part = total ? n / total : 0;
      var barre = carte.querySelector(".progression"), action = carte.querySelector(".parcours-action");
      if (barre) { barre.setAttribute("aria-valuenow", Math.round(part * 100)); barre.firstElementChild.style.transform = "scaleX(" + part + ")"; }
      if (action) action.textContent = n === 0 ? "Je commence" : n < total ? "Je reprends" : "Je revois la découverte";
    });
  }
  if (page === "accueil" || page === "decouverte") majParcours();
  if (page === "decouverte") {
    var listeModules = parId("modules-liste"), publies = reperesPublies();
    if (publies && listeModules) {
      vider(listeModules);
      publies.forEach(function (r, i) {
        var li = el("li", "module"), d = el("details"), s = el("summary");
        s.appendChild(el("span", "module-numero", String(i + 1)));
        s.appendChild(el("span", "module-titre", r.titre));
        d.appendChild(s); d.appendChild(el("p", null, r.texte)); li.appendChild(d); listeModules.appendChild(li);
      });
    }
    /* Les découvertes de la page (introduction, fenêtres, sujets innovants) sont dans assets/decouvertes.js. */
  }

  /* ---------- Recherche ---------- */
  var champ = parId("recherche"), resultats = parId("recherche-resultats");
  if (champ && resultats) {
    var index = null, actif = -1;
    var PICTOS = {
      page: "M5 4h14v16H5zM9 9h6M9 13h6",
      actu: "M4 5h13v14H4zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5",
      agenda: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
      formation: "M3 9l9-5 9 5-9 5zM7 11.5V16c1.500 1.300 3.200 2 5 2s3.500-.700 5-2v-4.500"
    };
    var entree = function (genre, titre, lien, texte, plus) {
      var e = { genre: genre, titre: titre, lien: lien, cle: simplifier(titre + " " + (texte || "") + " " + genre) };
      if (plus) Object.keys(plus).forEach(function (k) { e[k] = plus[k]; });
      return e;
    };
    var construire = function () {
      if (index) return Promise.resolve(index);
      var base = [];
      lireOutils().forEach(function (o) { if (o.lien && !o.enCours) base.push(entree("Module", o.nom, o.lien, o.fonction, { logo: o.logo, outil: o.id })); });
      PAGES.forEach(function (p) { base.push(entree("Page", p.titre, R + p.lien || "./", p.texte, { picto: "page" })); });
      FORMATIONS.forEach(function (f) { base.push(entree("Découverte", f.titre, R + f.lien, f.texte, { picto: "formation" })); });
      index = base;
      return Promise.all([
        charger("actualites").then(function (d) { d.actualites.forEach(function (a) { base.push(entree("Actualité", a.titre, a.lien ? chemin(a.lien) : R + "actualites/", a.resume + " " + a.categorie + " " + (a.region || ""), { picto: "actu", outil: a.outil })); }); }).catch(function () {}),
        charger("agenda").then(function (d) { aVenir(d.evenements).forEach(function (e) { var x = dateLocale(e.date); base.push(entree("Agenda · " + x.getDate() + " " + MOIS[x.getMonth()], e.titre, R + "agenda/", e.detail, { picto: "agenda" })); }); }).catch(function () {})
      ]).then(function () { return base; });
    };
    var fermer = function () { resultats.hidden = true; champ.setAttribute("aria-expanded", "false"); actif = -1; };
    var marquer = function () {
      [].forEach.call(resultats.querySelectorAll("a"), function (a, i) { a.classList.toggle("actif", i === actif); if (i === actif) a.scrollIntoView({ block: "nearest" }); });
    };
    var chercher = function () {
      var q = simplifier(champ.value).trim();
      if (!q) return fermer();
      construire().then(function (base) {
        if (simplifier(champ.value).trim() !== q) return;
        var mots = q.split(/\s+/);
        var trouves = base.filter(function (e) { return mots.every(function (m) { return e.cle.indexOf(m) >= 0; }); }).slice(0, 8);
        vider(resultats); actif = -1;
        if (!trouves.length) resultats.appendChild(el("li", "rr-vide", "Aucun résultat pour « " + champ.value.trim() + " »."));
        trouves.forEach(function (e) {
          var li = el("li"), a = el("a"); li.setAttribute("role", "option");
          a.setAttribute("href", e.lien || "./");
          if (e.genre === "Module" && e.outil) a.setAttribute("data-outil", e.outil);
          if (e.logo) { var img = el("img"); img.setAttribute("src", e.logo); img.setAttribute("alt", ""); a.appendChild(img); }
          else {
            var p = el("span", "rr-picto"), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), tr = document.createElementNS("http://www.w3.org/2000/svg", "path");
            svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); tr.setAttribute("d", PICTOS[e.picto] || PICTOS.page);
            svg.appendChild(tr); p.appendChild(svg); a.appendChild(p);
          }
          var t = el("span", "rr-texte"); t.appendChild(el("span", "rr-titre", e.titre)); t.appendChild(el("span", "rr-genre", e.genre));
          a.appendChild(t); li.appendChild(a); resultats.appendChild(li);
        });
        resultats.hidden = false; champ.setAttribute("aria-expanded", "true");
      });
    };
    champ.addEventListener("input", chercher);
    champ.addEventListener("focus", function () { construire(); if (champ.value.trim()) chercher(); });
    champ.addEventListener("keydown", function (e) {
      var liens = resultats.querySelectorAll("a");
      if (e.key === "Escape") { if (resultats.hidden) champ.value = ""; fermer(); }
      else if (e.key === "ArrowDown" && liens.length) { e.preventDefault(); actif = (actif + 1) % liens.length; marquer(); }
      else if (e.key === "ArrowUp" && liens.length) { e.preventDefault(); actif = (actif - 1 + liens.length) % liens.length; marquer(); }
      else if (e.key === "Enter" && liens.length) { e.preventDefault(); liens[actif < 0 ? 0 : actif].click(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest || !e.target.closest(".recherche")) fermer(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); champ.focus(); }
    });
  }

  /* ---------- Indicateur « projets innovants » : lecture anonyme du portefeuille de Studio ---------- */
  var nbProjets = parId("nb-projets");
  if (nbProjets && cfg.supabaseUrl && cfg.supabaseKey) {
    fetch(cfg.supabaseUrl + "/rest/v1/items?select=id,statut:data->>status,etape:data->>stage&id=like.pj:*", {
      headers: { apikey: cfg.supabaseKey, Accept: "application/json" }, cache: "no-store"
    }).then(function (r) {
      if (!r.ok) throw new Error("projets " + r.status);
      return r.json();
    }).then(function (lignes) {
      var enCours = 0, realises = 0, etude = 0, arretes = 0;
      (lignes || []).forEach(function (l) {
        if (l.statut === "cloture") realises++;
        else if (l.statut === "suspendu" || l.statut === "interrompu") arretes++;
        else if (l.etape === "developpement" || l.etape === "deploiement") enCours++;
        else etude++;
      });
      nbProjets.textContent = enCours + realises + etude;
      parId("projets-en-cours").textContent = enCours;
      parId("projets-realises").textContent = realises;
      parId("projets-a-l-etude").textContent = etude;
      retenir("nb-projets", enCours + realises + etude); retenir("projets-en-cours", enCours); retenir("projets-realises", realises); retenir("projets-a-l-etude", etude);
      var note = parId("projets-note");
      if (note && arretes) note.textContent = arretes + (arretes > 1 ? " projets suspendus ou arrêtés ne sont pas comptés. " : " projet suspendu ou arrêté n'est pas compté. ") + note.textContent;
    }).catch(function () { /* base injoignable : l'indicateur reste sur son tiret */ });
  }

  /* ---------- « Proposer une amélioration » : courriel prérempli vers l'équipe ---------- */
  var contact = String((window.EI_PORTAIL || {}).contact || "").trim();
  if (/^[^\s@<>?&]+@[^\s@<>?&]+\.[a-z]{2,}$/i.test(contact)) {
    var courriel = "mailto:" + contact +
      "?subject=" + encodeURIComponent("Portail innovation : proposition d'amélioration") +
      "&body=" + encodeURIComponent("Ce que je propose d'améliorer (démarche, module ou portail) :\n\nPourquoi :\n\nMa suggestion :\n");
    [].forEach.call(document.querySelectorAll("[data-contact]"), function (bloc) {
      [].forEach.call(bloc.querySelectorAll("a[data-courriel]"), function (a) { a.setAttribute("href", courriel); });
      bloc.hidden = false;
    });
    /* Lien du pied de page : tant que l'adresse manque, il mène à « Comment nous progressons ». */
    [].forEach.call(document.querySelectorAll("a[data-amelioration]"), function (a) { a.setAttribute("href", courriel); });
  }

  /* ---------- Utilisateurs connectés ---------- */
  var valeur = parId("nb-utilisateurs"), detail = parId("detail-utilisateurs"), pastille = parId("pastille-utilisateurs");
  if (window.EIPresence && valeur) {
    var noms = { portail: "Portail" };
    OUTILS.forEach(function (o) { noms[o.id] = o.nom; });
    window.EIPresence.rejoindre("portail", function (r) {
      valeur.textContent = r.total; retenir("nb-utilisateurs", r.total);
      if (pastille) pastille.classList.add("en-ligne");
      var lignes = Object.keys(r.parOutil).sort().map(function (o) { return (noms[o] || o) + " : " + r.parOutil[o]; });
      if (detail) detail.textContent = "Personnes connectées en ce moment, sur le portail et dans l'ensemble de ses modules. " + lignes.join(" · ");
    }, { cheminVendor: R + "assets/vendor/" }).catch(function () { valeur.textContent = "–"; });
  }
})();
