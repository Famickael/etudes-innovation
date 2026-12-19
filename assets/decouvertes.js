/* Portail Innovation : page Découverte.
   Introduction (quatre notions), modules de découverte ouverts en fenêtre (même format que celles des modules),
   tableau de l'innovation (nature, objet, intensité) et aperçu des sujets innovants.
   Contenu : data/decouvertes.json. Avancement gardé sur l'appareil (localStorage), sans compte. */
(function () {
  "use strict";
  var corps = document.body;
  if (corps.getAttribute("data-page") !== "decouverte") return;
  var R = corps.getAttribute("data-racine") || "";
  var CLE = "ei-portail-formation";
  var zoneIntro = document.getElementById("intro-parties");
  var zoneActivite = document.getElementById("intro-activite");
  var zoneTypo = document.getElementById("typologie");
  var zoneSujets = document.getElementById("sujets-liste-page");
  if (!zoneIntro) return;

  function el(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function svg(chemins, classe, boite) {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", boite || "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    if (classe) s.setAttribute("class", classe);
    [].concat(chemins).forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { return {}; } }
  function ecrire(a) { try { localStorage.setItem(CLE, JSON.stringify(a)); } catch (e) {} }
  function faites(id, total) { return (lire()[id] || []).filter(function (i) { return i < total; }); }
  function marquer(id, i) {
    var a = lire(), f = a[id] || [];
    if (f.indexOf(i) < 0) {
      f.push(i); a[id] = f; ecrire(a);
      /* Mesure d'usage anonyme (tableau de bord) : la découverte terminée (les séquences ne sont plus comptées une à une). */
      if (window.EIMesure) {
        var mod = typeof modules === "object" && modules ? modules[id] : null;
        if (mod && f.length === (mod.sequences || []).length) window.EIMesure.noter("decouverte-finie", id);
      }
    }
  }

  /* ---------- Activités : une seule bonne réponse, ou ranger chaque phrase dans sa famille ---------- */
  function activite(ac, reussie) {
    var bloc = el("div", "activite"), retour = el("p", "activite-retour");
    retour.setAttribute("aria-live", "polite");
    bloc.appendChild(el("p", "activite-question", ac.question));
    if (ac.type === "associer") {
      var choisis = [];
      (ac.lignes || []).forEach(function (lg, k) {
        var rang = el("div", "associer-ligne"); rang.appendChild(el("p", null, lg.texte));
        var groupe = el("div", "associer-choix"); groupe.setAttribute("role", "group"); groupe.setAttribute("aria-label", lg.texte);
        (ac.familles || []).forEach(function (fam) {
          var b = el("button", "choix choix-court", fam); b.type = "button"; b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", function () {
            [].forEach.call(groupe.children, function (x) { x.setAttribute("aria-pressed", "false"); x.classList.remove("juste", "faux"); });
            b.setAttribute("aria-pressed", "true"); b.classList.add(fam === lg.famille ? "juste" : "faux");
            choisis[k] = fam;
            var tout = ac.lignes.length, faits = choisis.filter(Boolean).length;
            var justes = ac.lignes.filter(function (x, n) { return choisis[n] === x.famille; }).length;
            retour.textContent = justes === tout ? (ac.conclusion ? "Tout est juste. " + ac.conclusion : "Tout est juste.") : faits === tout ? justes + " sur " + tout + " : corrigez les réponses en rouge." : "";
            if (justes === tout) reussie();
          });
          groupe.appendChild(b);
        });
        rang.appendChild(groupe); bloc.appendChild(rang);
      });
    } else {
      var liste = el("div", "activite-choix");
      (ac.choix || []).forEach(function (c) {
        var b = el("button", "choix", c.texte); b.type = "button"; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          [].forEach.call(liste.children, function (x) { x.setAttribute("aria-pressed", "false"); x.classList.remove("juste", "faux"); });
          b.setAttribute("aria-pressed", "true"); b.classList.add(c.juste ? "juste" : "faux");
          retour.textContent = c.retour || (c.juste ? "Oui." : "Pas tout à fait.");
          if (c.juste) reussie();
        });
        liste.appendChild(b);
      });
      bloc.appendChild(liste);
    }
    bloc.appendChild(retour);
    return bloc;
  }

  /* ---------- Fenêtre : la fenêtre commune du design system (DESIGN.md), variante large ; gestes d'ouverture et de fermeture : assets/fenetre.js ---------- */
  var voile = el("div", "voile dec-voile"), fenetre = el("section", "fenetre dec-fenetre"), fTete = el("div", "dec-fenetre-tete"), fTitres = el("div");
  var fEtiquette = el("p", "dec-fenetre-type"), fTitre = el("h2"), fCorps = el("div", "dec-fenetre-corps"), fPied = el("div", "dec-fenetre-pied");
  var fFermer = el("button", "dec-fermer"), origine = null, ouverte = "";
  voile.hidden = true; fenetre.hidden = true;
  fenetre.setAttribute("role", "dialog"); fenetre.setAttribute("aria-modal", "true"); fenetre.setAttribute("aria-labelledby", "dec-fenetre-titre");
  fTitre.id = "dec-fenetre-titre"; fTitre.tabIndex = -1;
  fFermer.type = "button"; fFermer.setAttribute("aria-label", "Fermer la fenêtre"); fFermer.appendChild(svg("M6 6l12 12M18 6L6 18"));
  fTitres.appendChild(fEtiquette); fTitres.appendChild(fTitre);
  fTete.appendChild(fTitres); fTete.appendChild(fFermer);
  fenetre.appendChild(fTete); fenetre.appendChild(fCorps); fenetre.appendChild(fPied);
  corps.appendChild(voile); corps.appendChild(fenetre);
  var autour = [].filter.call(corps.children, function (n) { return n.tagName === "MAIN" || n.tagName === "FOOTER" || n.tagName === "HEADER"; });

  function ouvrir(etiquette, titre, contenu, ancre) {
    var neuve = fenetre.hidden;
    if (neuve) origine = document.activeElement;
    fEtiquette.textContent = etiquette; fTitre.textContent = titre;
    vider(fCorps); vider(fPied); fPied.hidden = true; fCorps.appendChild(contenu); fCorps.scrollTop = 0;
    fenetre.hidden = false; voile.hidden = false; corps.classList.add("fenetre-ouverte");
    autour.forEach(function (n) { n.inert = true; });
    ouverte = ancre || "";
    try { history.replaceState(null, "", ancre ? "#" + ancre : location.pathname + location.search); } catch (e) {}
    if (neuve && window.Fenetre) window.Fenetre.ouvrir(fenetre, origine, voile);
    fTitre.focus();
  }
  function fermer() {
    if (fenetre.hidden) return;
    var fin = function () {
      fenetre.hidden = true; voile.hidden = true; corps.classList.remove("fenetre-ouverte");
      autour.forEach(function (n) { n.inert = false; });
      if (origine && document.contains(origine) && origine.focus) origine.focus();
      origine = null; majCartes();
    };
    ouverte = "";
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (window.Fenetre) window.Fenetre.fermer(fenetre, fin); else fin();
  }
  fFermer.addEventListener("click", fermer);
  voile.addEventListener("click", fermer);
  document.addEventListener("keydown", function (e) {
    if (fenetre.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); fermer(); return; }
    if (e.key !== "Tab") return;
    var f = [].filter.call(fenetre.querySelectorAll("button, a[href]"), function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var premier = f[0], dernier = f[f.length - 1], actif = document.activeElement;
    if (e.shiftKey && (actif === premier || !fenetre.contains(actif) || actif === fTitre)) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && (actif === dernier || !fenetre.contains(actif))) { e.preventDefault(); premier.focus(); }
  });

  /* ---------- Données ---------- */
  var donnees = null, modules = {}, types = {}, cartes = [];

  function majCartes() {
    cartes.forEach(function (c) {
      var n = faites(c.id, c.total).length, part = c.total ? n / c.total : 0;
      c.barre.setAttribute("aria-valuenow", Math.round(part * 100)); c.barre.firstElementChild.style.transform = "scaleX(" + part + ")";
      if (c.action) c.action.textContent = n === 0 ? c.libelle : n < c.total ? "Je reprends" : "Je revois la découverte";
      if (c.etat) c.etat.textContent = n === 0 ? "" : n < c.total ? n + " sur " + c.total : "Terminée";
    });
  }
  function barre(nom) {
    var b = el("span", "progression"); b.setAttribute("role", "progressbar"); b.setAttribute("aria-label", "Avancement : " + nom);
    b.setAttribute("aria-valuemin", "0"); b.setAttribute("aria-valuemax", "100"); b.setAttribute("aria-valuenow", "0");
    b.appendChild(el("span")); return b;
  }

  /* ---------- Un module de découverte dans la fenêtre : séquences à gauche, contenu à droite ---------- */
  function ouvrirModule(id, retourSujets) {
    var m = modules[id]; if (!m) return;
    if (window.EIMesure) window.EIMesure.noter("decouverte", id);
    var total = (m.sequences || []).length, platform = /^https:\/\//.test(donnees.platform || "") ? donnees.platform : "";
    var vue = el("div", "fd-module"), cote = el("nav", "fd-etapes"), scene = el("div", "fd-scene");
    cote.setAttribute("aria-label", "Séquences de la découverte");
    cote.appendChild(el("p", "fd-chapeau", m.chapeau));
    var jauge = barre(m.titre), compte = el("p", "fd-compte"); cote.appendChild(jauge); cote.appendChild(compte);
    var liste = el("ol", "fd-liste"), boutons = [], courant = 0;
    function rafraichir() {
      var f = faites(m.id, total);
      boutons.forEach(function (b, i) {
        if (i < total) { var ok = f.indexOf(i) >= 0; b.classList.toggle("fait", ok); b.etat.textContent = ok ? "Fait" : "À faire"; }
        if (i === courant) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      jauge.setAttribute("aria-valuenow", Math.round(f.length / total * 100)); jauge.firstElementChild.style.transform = "scaleX(" + (total ? f.length / total : 0) + ")";
      compte.textContent = f.length === total ? "Découverte terminée" : f.length + " activité" + (f.length > 1 ? "s" : "") + " sur " + total;
      majCartes();
    }
    function pied(i) {
      var nav = fPied; vider(nav); nav.hidden = false;
      nav.appendChild(el("p", "note", i < total ? "Séquence " + (i + 1) + " sur " + total : "Fin de la découverte"));
      if (i > 0) { var av = el("button", "bouton secondaire", "Précédent"); av.type = "button"; av.addEventListener("click", function () { montrer(i - 1, true); }); nav.appendChild(av); }
      if (i < total) { var ap = el("button", "bouton principal", i === total - 1 ? "Et après ?" : "Suivant"); ap.type = "button"; ap.addEventListener("click", function () { montrer(i + 1, true); }); nav.appendChild(ap); }
      return nav;
    }
    function montrer(i, viser) {
      courant = i; vider(scene);
      var bloc = el("article", "fd-sequence");
      if (i < total) {
        var sq = m.sequences[i];
        var h = el("h3", null, sq.titre); h.tabIndex = -1; bloc.appendChild(h);
        (sq.texte || []).forEach(function (t) { bloc.appendChild(el("p", null, t)); });
        if (sq.video && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/.test(sq.video.url)) {
var idv = sq.video.url.split("v=")[1], cadre = el("figure", "sequence-film"), film = el("iframe");
          film.src = "https://www.youtube-nocookie.com/embed/" + idv + "?rel=0"; film.title = sq.video.titre; film.loading = "lazy";
          film.setAttribute("allow", "encrypted-media; picture-in-picture; fullscreen"); film.setAttribute("allowfullscreen", "");
          film.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          var lg = el("figcaption", null, sq.video.titre + " · "), v = el("a", null, "Ouvrir sur YouTube"); v.href = sq.video.url; v.target = "_blank"; v.rel = "noopener";
          lg.appendChild(v); cadre.appendChild(film); cadre.appendChild(lg); bloc.appendChild(cadre);
        }
        if (sq.activite) bloc.appendChild(activite(sq.activite, function () { marquer(m.id, i); rafraichir(); }));
        else { marquer(m.id, i); }
      } else {
        bloc.classList.add("fd-fin");
        var hf = el("h3", null, "Et après ?"); hf.tabIndex = -1; bloc.appendChild(hf);
        if (m.rh) bloc.appendChild(el("p", "fd-rh", m.rh));
        if (m.suite) bloc.appendChild(el("p", null, m.suite));
        var actions = el("div", "fd-actions");
        if (platform) { var lp = el("a", "bouton principal", "J'ouvre PlatfOrm"); lp.href = platform; lp.target = "_blank"; lp.rel = "noopener"; actions.appendChild(lp); }
        if (m.pratique && /^[a-z-]+\/$/.test(m.pratique.lien || "")) {
          var la = el("a", "bouton " + (platform ? "contour" : "principal"), m.pratique.texte); la.href = R + m.pratique.lien;
          if (m.pratique.module) la.setAttribute("data-outil", m.pratique.module);
          actions.appendChild(la);
        }
        var zero = el("button", "bouton contour", "Recommencer"); zero.type = "button";
        zero.addEventListener("click", function () { var a = lire(); delete a[m.id]; ecrire(a); montrer(0, true); });
        actions.appendChild(zero);
        var clore = el("button", "bouton contour", retourSujets ? "Je reviens aux sujets innovants" : "Je ferme la découverte"); clore.type = "button";
        clore.addEventListener("click", function () { if (retourSujets) ouvrirSujets(retourSujets === true ? "" : retourSujets); else fermer(); });
        actions.appendChild(clore); bloc.appendChild(actions);
      }
      scene.appendChild(bloc); pied(i);
      rafraichir();
      if (viser) { fCorps.scrollTop = 0; scene.scrollTop = 0; var cible = bloc.querySelector("h3"); if (cible) cible.focus(); }
    }
    (m.sequences || []).concat([{ titre: "Et après ?" }]).forEach(function (sq, i) {
      var li = el("li"), b = el("button", "fd-etape"); b.type = "button";
      b.appendChild(el("span", "fd-numero", i < total ? String(i + 1) : "→"));
      b.appendChild(el("span", "fd-etape-titre", sq.titre));
      b.etat = el("span", "fd-etat", i < total ? "À faire" : ""); if (i < total) b.appendChild(b.etat);
      b.addEventListener("click", function () { montrer(i, true); });
      li.appendChild(b); liste.appendChild(li); boutons.push(b);
    });
    cote.appendChild(liste);
    if (retourSujets) {
      var retour = el("button", "fd-retour", "Retour aux sujets innovants"); retour.type = "button";
      retour.addEventListener("click", function () { ouvrirSujets(retourSujets === true ? "" : retourSujets); });
      cote.appendChild(retour);
    }
    vue.appendChild(cote); vue.appendChild(scene);
    var f = faites(m.id, total), premier = 0;
    while (premier < total && f.indexOf(premier) >= 0) premier++;
    ouvrir(m.etiquette || "Découverte", m.titre, vue, m.id);
    montrer(premier >= total ? 0 : premier, false);
  }

  /* ---------- Aperçu des sujets innovants, dans la fenêtre ---------- */
  function pastille(t) {
    var p = el("span", "sujet-type" + (t.retenu ? " retenu" : ""), t.nom);
    p.title = t.axe + " : " + t.definition; return p;
  }
  function carteSujet(s, typeId, surPage) {
    var c = el("li", "sujet");
    c.appendChild(el(surPage ? "h3" : "h4", null, s.titre));
    c.appendChild(el("p", "sujet-pitch", s.pitch));
    c.appendChild(el("p", null, s.texte));
    var ps = el("p", "sujet-types");
    (s.types || []).forEach(function (id) { if (types[id]) ps.appendChild(pastille(types[id])); });
    c.appendChild(ps);
    if (s.decouverte && modules[s.decouverte]) {
      var b = el("button", surPage ? "bouton secondaire" : "bouton principal", "J'ouvre la découverte"); b.type = "button";
      if (surPage) b.setAttribute("aria-haspopup", "dialog");
      b.addEventListener("click", function () { ouvrirModule(s.decouverte, surPage ? false : (typeId || true)); });
      c.appendChild(b);
    } else if (s.lien && /^[a-z-]+\/$/.test(s.lien.lien || "")) {
      var a = el("a", "bouton secondaire", s.lien.texte); a.href = R + s.lien.lien;
      if (s.lien.module) a.setAttribute("data-outil", s.lien.module);
      c.appendChild(a);
    }
    return c;
  }
  function ouvrirSujets(typeId, premier) {
    var S = donnees.sujets || {}, t = types[typeId], vue = el("div", "fd-sujets");
    var lies = [], autres = [];
    (S.liste || []).forEach(function (s) { (t && (s.types || []).indexOf(typeId) >= 0 ? lies : autres).push(s); });
    if (t) {
      var fiche = el("section", "type-fiche" + (t.retenu ? " retenu" : ""));
      fiche.appendChild(el("p", "type-axe", t.axe + " · " + t.question));
      fiche.appendChild(el("h3", null, t.libelle || "Innovation " + t.nom.charAt(0).toLowerCase() + t.nom.slice(1)));
      fiche.appendChild(el("p", "type-definition", t.definition));
      if (t.exemple) { var ex = el("p", "type-exemple"); ex.appendChild(el("strong", null, "Par exemple : ")); ex.appendChild(document.createTextNode(t.exemple)); fiche.appendChild(ex); }
      var avis = el("p", "type-avis");
      avis.appendChild(el("strong", null, t.retenu ? "Ce qui nous intéresse chez Opco EP. " : "Moins au cœur de notre activité. "));
      avis.appendChild(document.createTextNode(t.retenu ? (t.pourquoi || "") : "Nous la suivons par la veille, sans en faire une priorité."));
      fiche.appendChild(avis);
      vue.appendChild(fiche);
    } else {
      vue.appendChild(el("p", "fd-chapeau", S.chapeau || ""));
    }
    function groupe(titre, liste) {
      if (!liste.length) return;
      var sec = el("section", "sujets-groupe"); sec.appendChild(el("h3", null, titre));
      var ul = el("ul", "sujets-liste"); liste.forEach(function (s) { ul.appendChild(carteSujet(s, typeId)); });
      sec.appendChild(ul); vue.appendChild(sec);
    }
    if (t) {
      if (lies.length) groupe(lies.length > 1 ? "Les sujets innovants qui s'y rattachent" : "Le sujet innovant qui s'y rattache", lies);
      else vue.appendChild(el("p", "sujets-vide", "Aucun sujet du portail ne s'y rattache pour l'instant."));
      groupe("Les autres sujets innovants", autres);
    } else {
      autres.sort(function (x, y) { return (y.id === premier) - (x.id === premier); });
      groupe("Les sujets innovants", autres);
    }
    if (S.rh) vue.appendChild(el("p", "sujets-rh", S.rh));
    ouvrir("Sujets innovants", t ? t.axe + " : " + t.nom.charAt(0).toLowerCase() + t.nom.slice(1) : (S.titre || "Aperçu des sujets innovants"), vue, t ? "sujets-" + typeId : "sujets");
  }

  /* ---------- Page : introduction, tableau de l'innovation ---------- */
  function dessinerIntro(I) {
    (I.parties || []).forEach(function (p, i) {
      var m = modules[p.module], li = el("li", "notion");
      var img = el("img", "notion-image"); img.src = R + "assets/illustrations/" + p.module + ".svg"; img.alt = ""; img.width = 640; img.height = 400; img.loading = "lazy";
      li.appendChild(img);
      li.appendChild(el("h3", null, p.titre));
      (p.texte || []).forEach(function (t) { li.appendChild(el("p", null, t)); });
      if (m) {
        var bas = el("div", "notion-suite"), total = m.sequences.length;
        var info = el("p", "notion-duree"), etat = el("span", "notion-etat");
        info.appendChild(document.createTextNode("Découverte : " + total + " séquences" + (m.duree ? " · " + m.duree : "") + " ")); info.appendChild(etat);
        var b = barre(m.titre), action = el("button", "bouton secondaire notion-action", "J'approfondis"); action.type = "button";
        action.setAttribute("aria-haspopup", "dialog");
        action.addEventListener("click", function () { ouvrirModule(m.id); });
        bas.appendChild(info); bas.appendChild(action); li.appendChild(bas);
        cartes.push({ id: m.id, total: total, barre: b, action: action, etat: etat, libelle: "J'approfondis" });
      }
      zoneIntro.appendChild(li);
    });
    if (zoneActivite && I.activite) {
      zoneActivite.appendChild(activite(I.activite, function () { marquer("comprendre", 0); }));
    }
  }
  var TRAIT = "M22 47C15 24 58 9 108 8c50-1 80 13 79 33-1 22-43 33-92 32C50 72 13 64 12 42 11 24 38 13 70 9";
  function cercle(dans) {
    var c = svg(TRAIT, "typo-cercle", "0 0 200 80"); c.setAttribute("preserveAspectRatio", "none"); dans.appendChild(c);
  }
  function dessinerTypologie(T) {
    (T.axes || []).forEach(function (axe) {
      var rang = el("section", "typo-axe"), tete = el("div", "typo-axe-tete"), h = el("h3", null, axe.titre); h.id = "typo-" + axe.id;
      rang.setAttribute("aria-labelledby", h.id);
      tete.appendChild(h); tete.appendChild(el("p", null, axe.question)); rang.appendChild(tete);
      var ul = el("ul", "typo-carreaux");
      (axe.types || []).forEach(function (t) {
        var li = el("li"), b = el("div", "typo-carreau" + (t.retenu ? " retenu" : "")); b.tabIndex = 0;
        var face = el("span", "typo-face"), mot = el("span", "typo-mot", t.nom);
        if (t.retenu) { cercle(mot); mot.appendChild(el("span", "lecteur", " (nous intéresse)")); }
        face.appendChild(mot); b.appendChild(face);
        var dos = el("span", "typo-dos"); dos.id = "typo-def-" + t.id;
        dos.appendChild(el("strong", null, t.nom)); dos.appendChild(el("span", null, t.definition));
        b.appendChild(dos); b.setAttribute("aria-describedby", dos.id);
        li.appendChild(b); ul.appendChild(li);
      });
      rang.appendChild(ul); zoneTypo.appendChild(rang);
    });
    var leg = el("p", "typo-legende"), signe = el("span", "typo-mot typo-exemple", "entouré");
    cercle(signe); leg.appendChild(signe); leg.appendChild(document.createTextNode(T.legende || ""));
    zoneTypo.appendChild(leg);
    if ("IntersectionObserver" in window) {
      var guet = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { zoneTypo.classList.add("vue"); guet.disconnect(); } }); }, { threshold: .3 });
      guet.observe(zoneTypo);
    } else zoneTypo.classList.add("vue");
  }

  /* ---------- Sujets innovants sur la page : recherche, tris par type, trois rangs puis « Voir plus » ---------- */
  function sansAccent(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function dessinerSujetsPage(S) {
    var liste = S.liste || [], champ = document.getElementById("sujets-champ"), puces = document.getElementById("sujets-puces");
    var plus = document.getElementById("sujets-plus"), boutonPlus = document.getElementById("sujets-plus-bouton"), compte = document.getElementById("sujets-compte");
    var tri = "", deplie = false, vide = el("li", "sujets-vide", "Aucun sujet ne correspond. Essayez un autre mot ou un autre tri.");
    var fiches = liste.map(function (s) {
      var noms = (s.types || []).map(function (id) { return types[id] ? types[id].nom : ""; }).join(" ");
      return { sujet: s, carte: carteSujet(s, "", true), texte: sansAccent([s.titre, s.pitch, s.texte, noms].join(" ")) };
    });
    fiches.forEach(function (f) { zoneSujets.appendChild(f.carte); });
    function colonnes() { return Math.max(1, getComputedStyle(zoneSujets).gridTemplateColumns.split(" ").length); }
    function maj() {
      var mot = sansAccent(champ ? champ.value.trim() : ""), limite = 3 * colonnes(), n = 0;
      fiches.forEach(function (f) {
        var ok = (!tri || (f.sujet.types || []).indexOf(tri) >= 0) && (!mot || f.texte.indexOf(mot) >= 0);
        if (ok) n++;
        f.carte.hidden = !ok || (!deplie && n > limite);
      });
      if (n === 0) zoneSujets.appendChild(vide); else if (vide.parentNode) vide.parentNode.removeChild(vide);
      if (plus) plus.hidden = deplie || n <= limite;
      if (boutonPlus) boutonPlus.textContent = "Voir plus (" + Math.max(0, n - limite) + ")";
      if (compte) compte.textContent = n + (n > 1 ? " sujets innovants" : " sujet innovant");
    }
    function puce(id, nom) {
      var b = el("button", null, nom); b.type = "button"; b.setAttribute("aria-pressed", id === tri ? "true" : "false");
      b.addEventListener("click", function () {
        tri = id; deplie = false;
        [].forEach.call(puces.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
        maj();
      });
      puces.appendChild(b);
    }
    if (puces) {
      puce("", "Tous");
      Object.keys(types).forEach(function (id) {
        if (liste.some(function (s) { return (s.types || []).indexOf(id) >= 0; })) puce(id, types[id].nom);
      });
    }
    var rechercheNotee = false;
    if (champ) champ.addEventListener("input", function () {
      if (!rechercheNotee && champ.value.trim().length >= 3) { rechercheNotee = true; if (window.EIMesure) window.EIMesure.noter("recherche", "decouverte"); }
      deplie = false; maj();
    });
    if (boutonPlus) boutonPlus.addEventListener("click", function () {
      var premier = fiches.filter(function (f) { return f.carte.hidden; })[0];
      deplie = true; maj();
      if (premier && !premier.carte.hidden) { var b = premier.carte.querySelector("button, a"); if (b) b.focus(); }
    });
    var attente; window.addEventListener("resize", function () { clearTimeout(attente); attente = setTimeout(maj, 150); });
    var rh = document.getElementById("sujets-page-rh");
    if (rh && S.rh) { rh.textContent = S.rh; rh.hidden = false; }
    maj();
  }

  function selonAncre() {
    var a = decodeURIComponent((location.hash || "").slice(1));
    if (!a || a === ouverte) return;
    if (modules[a]) ouvrirModule(a);
    else if (a === "sujets") ouvrirSujets("");
    else if (a.indexOf("sujet-") === 0) ouvrirSujets("", a.slice(6));
    else if (a.indexOf("sujets-") === 0 && types[a.slice(7)]) ouvrirSujets(a.slice(7));
    else if (a === "comprendre") { var s = document.getElementById("introduction"); if (s) s.scrollIntoView(); }
  }

  fetch(R + "data/decouvertes.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("decouvertes " + r.status);
    return r.json();
  }).then(function (d) {
    donnees = d;
    (d.modules || []).forEach(function (m) { modules[m.id] = m; });
    ((d.typologie || {}).axes || []).forEach(function (axe) {
      (axe.types || []).forEach(function (t) { t.axe = axe.titre; t.question = axe.question; types[t.id] = t; });
    });
    dessinerIntro(d.introduction || {});
    if (zoneTypo && d.typologie) dessinerTypologie(d.typologie);
    if (zoneSujets && donnees.sujets) dessinerSujetsPage(donnees.sujets);
    majCartes();
    selonAncre();
    window.addEventListener("hashchange", selonAncre);
  }).catch(function () {
    zoneIntro.appendChild(el("li", "vide", "Les découvertes n'ont pas pu être chargées."));
  });
})();
