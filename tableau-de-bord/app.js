/* Tableau de bord de l'innovation.
   Deux sources :
   - la base partagée (fonction tableau_lire) : mesure d'usage anonyme par jour, idées, propositions ;
   - les contenus du dépôt (actualités, agenda, appels à idées, découvertes, recueils des modules).
   La fréquentation n'est rendue par la base qu'aux administrateurs, sauf si le réglage l'ouvre à tous. */
(function () {
  "use strict";
  var cfg = window.EI_PRESENCE || {}, URL_BASE = (cfg.supabaseUrl || "").replace(/\/$/, "");
  var NS = "http://www.w3.org/2000/svg";
  var elCats = document.getElementById("categories"), elDetail = document.getElementById("detail");
  var elBulle = document.getElementById("infobulle");
  var jours = 30, choix = "frequentation", D = null, S = {}, clientAdmin = null, boutonReglage = null, serie = "visites";

  var PAGES = [["accueil", "Accueil"], ["demarche", "Notre démarche"], ["decouverte", "Découvertes"], ["actualites", "Actualités"],
    ["agenda", "Agenda"], ["modules", "Modules"], ["tableau-de-bord", "Tableau de bord"]];
  var MODULES = [["eureka", "Eurêka"], ["certinno", "CertInno"], ["horizon", "Horizon"], ["promptpedia", "Promptpédia"],
    ["glossaire", "Glossaire"], ["eclaireurs", "Éclaireurs"], ["studio", "Studio"]];
  var EXTERNES = [["sismo", "Sismo"]];
  var SUIVIS = { deposee: "Déposée", etude: "À l'étude", retenue: "Retenue", projet: "Devenue un projet", non_retenue: "Non retenue" };
  var TYPES_RDV = { atelier: "Ateliers", webinaire: "Webinaires", echeance: "Échéances" };

  var PICTOS = {
    frequentation: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.5"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.7a3.5 3.5 0 0 1 0 6.6"/>',
    pages: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    modules: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    actualites: '<path d="M5 4h11v16H6.5A2.5 2.5 0 0 1 4 17.500V5a1 1 0 0 1 1-1z"/><path d="M16 9h4v8.500a2.500 2.500 0 0 1-2.500 2.500"/><path d="M7.500 8h5M7.500 12h5M7.500 16h3"/>',
    agenda: '<rect x="3.5" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    idees: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.800 10.600c.700.600 1.100 1.300 1.200 2.400h5.200c.100-1.100.500-1.800 1.200-2.400A6 6 0 0 0 12 3z"/>',
    projets: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    ressources: '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500z"/><path d="M4 20.500A2.500 2.500 0 0 0 6.500 21H20v-3"/>',
    consultations: '<path d="M4 4l6.500 16 2.300-6.700L19.500 11z"/><path d="M14 14l5.500 5.500"/>',
    traiter: '<path d="M4 13l2.500-8h11L20 13v6H4z"/><path d="M4 13h4.500l1 2.500h5l1-2.500H20"/>'
  };

  /* ---------- Outillage ---------- */
  function h(nom, attrs, enfants) {
    var e = document.createElement(nom), k;
    for (k in (attrs || {})) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") e.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (enfants || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function svg(nom, attrs) { var e = document.createElementNS(NS, nom), k; for (k in (attrs || {})) e.setAttribute(k, attrs[k]); return e; }
  function picto(id) {
    var s = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
    var doc = new DOMParser().parseFromString('<svg xmlns="' + NS + '">' + PICTOS[id] + "</svg>", "image/svg+xml");
    Array.prototype.forEach.call(doc.documentElement.childNodes, function (n) { s.appendChild(document.importNode(n, true)); });
    return s;
  }
  function propre(t) {
    return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9_.-]+/g, "-").replace(/^[^a-z0-9]+|-+$/g, "").slice(0, 80);
  }
  function nb(n) { return n == null ? "–" : Number(n).toLocaleString("fr-FR"); }
  function pluriel(n, un, plusieurs) { return n > 1 ? plusieurs : un; }
  function dateLongue(iso) { var p = iso.split("-"); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function dateCourte(iso) { var p = iso.split("-"); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); }
  function ajouterJours(iso, n) {
    var p = iso.split("-"), d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + n));
    return d.toISOString().slice(0, 10);
  }
  function json(chemin) { return fetch(chemin, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function texte(chemin) { return fetch(chemin, { cache: "no-cache" }).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }); }
  function script(chemin) {
    return new Promise(function (ok) {
      var s = document.createElement("script"); s.src = chemin; s.onload = s.onerror = function () { ok(); }; document.head.appendChild(s);
    });
  }

  function lireAppels() {
    if (!URL_BASE || !cfg.supabaseKey) return Promise.resolve(null);
    return fetch(URL_BASE + "/rest/v1/eureka_appels?select=id,titre,ouverture,echeance&order=echeance.asc&limit=200", { headers: { apikey: cfg.supabaseKey } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  /* ---------- Lecture des contenus du dépôt ---------- */
  function lireContenus() {
    return Promise.all([
      json("../data/actualites.json"), json("../data/agenda.json"), json("../data/decouvertes.json"),
      texte("../eureka/index.html"), texte("../certinno/index.html"),
      script("../glossaire/termes.js"), script("../promptpedia/prompts.js"), script("../eclaireurs/pratiques.js"),
      lireProjets(), lireAppels()
    ]).then(function (r) {
      S.actus = (r[0] && r[0].actualites) || [];
      S.agenda = (r[1] && r[1].evenements) || []; S.agendaExemple = !!(r[1] && r[1].exemple);
      S.decouvertes = (r[2] && r[2].modules) || [];
      /* Appels : ceux de la base (table eureka_appels) s'il y en a, sinon les exemples écrits dans la page d'Eurêka.
         L'état se déduit des dates : à venir, ouvert jusqu'à la clôture incluse, puis clos. */
      S.appels = [];
      var jourJ = (function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); })();
      var etatAppel = function (ouv, ech) { return ouv && jourJ < ouv ? "a-venir" : ech && jourJ > ech ? "clos" : "ouvert"; };
      if (Array.isArray(r[9]) && r[9].length) r[9].forEach(function (a) {
        if (a && typeof a.id === "string") S.appels.push({ id: a.id, titre: String(a.titre || a.id), statut: etatAppel(a.ouverture, a.echeance), echeance: String(a.echeance || "") });
      });
      else {
        var bloc = /const APPELS_DEPART = \[([\s\S]*?)\n\];/.exec(r[3] || "");
        if (bloc) bloc[1].split(/\n\s*\{id:/).slice(1).forEach(function (m) {
          var id = /^"([^"]+)"/.exec(m), t = /titre:"((?:[^"\\]|\\.)*)"/.exec(m), ouv = /ouverture:"([0-9-]+)"/.exec(m), ech = /echeance:"([0-9-]+)"/.exec(m);
          if (id) S.appels.push({ id: id[1], titre: t ? t[1].replace(/\\"/g, '"') : id[1], statut: etatAppel(ouv && ouv[1], ech && ech[1]), echeance: ech ? ech[1] : "" });
        });
      }
      var fiches = /const FICHES = \[([\s\S]*?)\n\];/.exec(r[4] || "");
      S.badges = fiches ? (fiches[1].match(/"id":/g) || []).length : null;
      S.termes = Array.isArray(window.GLOSSAIRE_TERMES) ? window.GLOSSAIRE_TERMES.length : null;
      S.prompts = Array.isArray(window.PROMPTPEDIA_DEPART) ? window.PROMPTPEDIA_DEPART.length : null;
      S.pratiques = Array.isArray(window.ECLAIREURS_FICHES) ? window.ECLAIREURS_FICHES.length : null;
      S.projets = r[8];
    });
  }
  function lireProjets() {
    if (!URL_BASE) return Promise.resolve(null);
    return fetch(URL_BASE + "/rest/v1/items?select=id,statut:data->>status,etape:data->>stage&id=like.pj:*", { headers: { apikey: cfg.supabaseKey } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (l) {
        if (!Array.isArray(l)) return null;
        var p = { cours: 0, realises: 0, etude: 0, arret: 0 };
        l.forEach(function (x) {
          if (x.statut === "cloture") p.realises++;
          else if (x.statut === "suspendu" || x.statut === "interrompu") p.arret++;
          else if (x.etape === "developpement" || x.etape === "deploiement") p.cours++;
          else p.etude++;
        });
        p.total = p.cours + p.realises + p.etude;
        return p;
      }).catch(function () { return null; });
  }

  /* ---------- Lecture de la base ---------- */
  function lireBase() {
    if (clientAdmin) return clientAdmin.rpc("tableau_lire", { p_jours: jours }).then(function (r) { return r.error ? null : r.data; }, function () { return null; });
    if (!URL_BASE) return Promise.resolve(null);
    return fetch(URL_BASE + "/rest/v1/rpc/tableau_lire", {
      method: "POST", headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify({ p_jours: jours })
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function charger() {
    elCats.setAttribute("aria-busy", "true");
    return lireBase().then(function (d) {
      D = d; elCats.removeAttribute("aria-busy");
      afficher();
    });
  }

  /* ---------- Calculs sur la mesure ---------- */
  function lignes() { return (D && D.mesure) || []; }
  function total(page, cle) {
    var t = { vues: 0, visites: 0 };
    lignes().forEach(function (l) { if (l[1] === page && l[2] === (cle || "")) { t.vues += l[3]; t.visites += l[4]; } });
    return t;
  }
  function parCle(page) {
    var m = {};
    lignes().forEach(function (l) { if (l[1] === page && l[2]) m[l[2]] = (m[l[2]] || 0) + l[3]; });
    return m;
  }
  function sommeCles(page) { var m = parCle(page), s = 0, k; for (k in m) s += m[k]; return s; }
  function parJour(page) {
    if (!D || !D.mesure || !D.debut_mesure) return [];
    var debut = D.debut_mesure > D.depuis ? D.debut_mesure : D.depuis, idx = {}, liste = [], j;
    for (j = debut; j <= D.aujourdhui; j = ajouterJours(j, 1)) { idx[j] = liste.length; liste.push({ jour: j, vues: 0, visites: 0 }); }
    lignes().forEach(function (l) { if (l[1] === page && l[2] === "" && idx[l[0]] != null) { liste[idx[l[0]]].vues += l[3]; liste[idx[l[0]]].visites += l[4]; } });
    return liste;
  }
  function mesureVisible() { return !!(D && D.mesure); }
  function act(k) { return D && D.activite ? D.activite[k] : null; }

  /* ---------- Briques d'affichage ---------- */
  function chiffres(liste) {
    return h("div", { class: "tdb-chiffres" }, liste.filter(Boolean).map(function (c) {
      return h("div", { class: "tdb-chiffre" }, [h("b", { text: nb(c[0]) }), h("span", { text: c[1] }), c[2] ? h("a", { href: c[2], text: c[3] || "Ouvrir" }) : null]);
    }));
  }
  function barres(liste, unite) {
    liste = liste.filter(function (x) { return x && x[1] != null; });
    if (!liste.length) return h("p", { class: "tdb-vide", text: "Rien à afficher pour le moment." });
    var max = Math.max.apply(null, liste.map(function (x) { return x[1]; })) || 1;
    var ul = h("ul", { class: "tdb-barres" });
    liste.forEach(function (x) {
      var b = h("span", { class: "barre" });
      ul.appendChild(h("li", { title: x[0] + " : " + nb(x[1]) + (unite ? " " + unite : "") + (x[2] ? " (" + x[2] + ")" : "") }, [
        h("span", { class: "tdb-nom", text: x[0] }), h("span", { class: "piste", "aria-hidden": "true" }, [b]),
        h("span", { class: "tdb-val" }, [nb(x[1]), x[2] ? h("small", { text: x[2] }) : null])
      ]));
      requestAnimationFrame(function () { b.style.width = (x[1] / max * 100) + "%"; });
    });
    return ul;
  }
  function message(t) { return h("p", { class: "tdb-message", text: t }); }
  function titre(t) { return h("h3", { text: t }); }
  function sansDonnees() {
    return h("p", { class: "tdb-vide", text: D && !D.debut_mesure ? "La mesure vient d'être mise en place : les premiers chiffres apparaîtront dès les prochaines visites." : "Aucune visite comptée sur cette période." });
  }

  /* Courbe par jour : une seule série à la fois (visites ou pages vues), valeur lue au survol, tableau en dessous. */
  function courbe(page) {
    var donnees = parJour(page), boite = h("div");
    if (!donnees.length) return sansDonnees();
    var bascule = h("div", { class: "tdb-bascule", role: "group", "aria-label": "Série affichée" });
    [["visites", "Visites"], ["vues", "Pages vues"]].forEach(function (s) {
      bascule.appendChild(h("button", { type: "button", class: "tdb-puce", "aria-pressed": String(serie === s[0]), text: s[1], onclick: function () { serie = s[0]; afficherDetail(); } }));
    });
    boite.appendChild(bascule);
    var etroit = window.innerWidth < 600, L = etroit ? 380 : 720, H = etroit ? 210 : 230, mg = { h: 14, d: 16, b: 26, g: 40 }, n = donnees.length;
    var max = Math.max.apply(null, donnees.map(function (d) { return d[serie]; }));
    var pas = max <= 4 ? 1 : Math.pow(10, Math.floor(Math.log10(max / 4))); pas = [1, 2, 5, 10].map(function (k) { return k * pas; }).filter(function (p) { return max / p <= 5; })[0] || pas * 10;
    var haut = Math.max(pas * Math.ceil(max / pas), pas);
    function x(i) { return n === 1 ? (mg.g + L - mg.d) / 2 : mg.g + i * (L - mg.g - mg.d) / (n - 1); }
    function y(v) { return mg.h + (H - mg.h - mg.b) * (1 - v / haut); }
    var nomSerie = serie === "visites" ? "visites" : "pages vues";
    var s = svg("svg", { viewBox: "0 0 " + L + " " + H, role: "img", "aria-label": "Nombre de " + nomSerie + " par jour, du " + dateLongue(donnees[0].jour) + " au " + dateLongue(donnees[n - 1].jour) + ". Maximum : " + nb(max) + "." });
    for (var v = 0; v <= haut; v += pas) {
      s.appendChild(svg("line", { class: "grille", x1: mg.g, x2: L - mg.d, y1: y(v), y2: y(v) }));
      var t = svg("text", { class: "axe", x: mg.g - 8, y: y(v) + 4, "text-anchor": "end" }); t.textContent = nb(v); s.appendChild(t);
    }
    var reperes = n <= 8 ? donnees.map(function (_, i) { return i; }) : [0, Math.round((n - 1) / 3), Math.round(2 * (n - 1) / 3), n - 1];
    reperes.forEach(function (i, k) {
      var e = svg("text", { class: "axe", x: x(i), y: H - 6, "text-anchor": n === 1 ? "middle" : k === 0 ? "start" : k === reperes.length - 1 ? "end" : "middle" });
      e.textContent = dateCourte(donnees[i].jour); s.appendChild(e);
    });
    var pts = donnees.map(function (d, i) { return x(i).toFixed(1) + "," + y(d[serie]).toFixed(1); });
    if (n > 1) {
      s.appendChild(svg("path", { class: "aire", d: "M" + x(0) + "," + y(0) + " L" + pts.join(" L") + " L" + x(n - 1) + "," + y(0) + " Z" }));
      s.appendChild(svg("path", { class: "trait", d: "M" + pts.join(" L") }));
    }
    var repere = svg("line", { class: "repere", y1: mg.h, y2: H - mg.b }); s.appendChild(repere);
    var point = svg("circle", { class: "point", r: 5, cx: x(n - 1), cy: y(donnees[n - 1][serie]) }); s.appendChild(point);
    var zone = svg("rect", { class: "zone", x: 0, y: 0, width: L, height: H }); s.appendChild(zone);
    function viser(e) {
      var r = s.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * L;
      var i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((px - mg.g) / ((L - mg.g - mg.d) / (n - 1))))), d = donnees[i];
      point.setAttribute("cx", x(i)); point.setAttribute("cy", y(d[serie]));
      repere.setAttribute("x1", x(i)); repere.setAttribute("x2", x(i)); repere.style.visibility = "visible";
      elBulle.textContent = ""; elBulle.appendChild(h("b", { text: nb(d[serie]) })); elBulle.appendChild(document.createTextNode(" " + (d[serie] > 1 ? nomSerie : nomSerie.replace(/s\b/g, "")) + " · " + dateLongue(d.jour)));
      elBulle.hidden = false;
      var bl = elBulle.offsetWidth, gx = r.left + x(i) / L * r.width + 12;
      if (gx + bl > window.innerWidth - 8) gx = r.left + x(i) / L * r.width - bl - 12;
      elBulle.style.left = Math.max(8, gx) + "px"; elBulle.style.top = (r.top + y(d[serie]) / H * r.height - 34) + "px";
    }
    function quitter() { elBulle.hidden = true; repere.style.visibility = "hidden"; point.setAttribute("cx", x(n - 1)); point.setAttribute("cy", y(donnees[n - 1][serie])); }
    zone.addEventListener("pointermove", viser); zone.addEventListener("pointerdown", viser); zone.addEventListener("pointerleave", quitter);
    boite.appendChild(h("div", { class: "tdb-courbe" }, [s]));
    var corps = h("tbody");
    donnees.slice().reverse().forEach(function (d) { corps.appendChild(h("tr", null, [h("td", { text: dateLongue(d.jour) }), h("td", { text: nb(d.visites) }), h("td", { text: nb(d.vues) })])); });
    boite.appendChild(h("details", { class: "tdb-table" }, [h("summary", { text: "Voir les chiffres jour par jour" }),
      h("table", null, [h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Jour" }), h("th", { scope: "col", text: "Visites" }), h("th", { scope: "col", text: "Pages vues" })])]), corps])]));
    return boite;
  }

  /* ---------- Catégories ---------- */
  function avenir() { return S.agenda.filter(function (e) { return e.date >= (D ? D.aujourdhui : new Date().toISOString().slice(0, 10)); }); }
  function appelsOuverts() { return S.appels.filter(function (a) { return a.statut === "ouvert"; }); }
  function nomAppel(id) { var a = S.appels.filter(function (x) { return x.id === id; })[0]; return a ? a.titre : id; }
  function nomActu(id) { var a = S.actus.filter(function (x) { return x.id === id; })[0]; return a ? a.titre : id; }
  function compter(liste, champ) { var m = {}; liste.forEach(function (x) { m[x[champ]] = (m[x[champ]] || 0) + 1; }); return m; }
  function versBarres(m, noms) { return Object.keys(m).map(function (k) { return [noms ? (typeof noms === "function" ? noms(k) : noms[k] || k) : k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function vuesModules() { return MODULES.reduce(function (s, m) { return s + total(m[0]).vues; }, 0) + EXTERNES.reduce(function (s, m) { return s + (parCle("module")[m[0]] || 0); }, 0); }
  function vuesPages() { return PAGES.reduce(function (s, p) { return s + total(p[0]).vues; }, 0); }
  function nbRessources() { return (S.prompts || 0) + (act("prompts_valides") || 0) + (S.termes || 0) + (S.pratiques || 0) + (act("partages_valides") || 0) + (S.badges || 0); }

  function nomDans(liste, champ) { return function (id) { var x = (liste || []).filter(function (e) { return String(e.id) === id; })[0]; return x && x[champ] ? x[champ] : id; }; }
  /* Types d'éléments ouverts : [type compté, libellé, titre du palmarès, fonction de nom]. */
  var TYPES = [
    ["actu", "Articles ouverts", "Les articles les plus ouverts", nomActu], ["rdv", "Rendez-vous ouverts", "Les rendez-vous les plus ouverts", null],
    ["appel", "Appels à idées ouverts", "Les appels à idées les plus ouverts", nomAppel],
    ["prompt", "Prompts ouverts", "Les prompts les plus ouverts", function (id) { var x = (window.PROMPTPEDIA_DEPART || []).filter(function (e) { return propre(e.titre) === id; })[0]; return x ? x.titre : id; }],
    ["pratique", "Pratiques ouvertes", "Les pratiques les plus ouvertes", function (id) { return nomDans(window.ECLAIREURS_FICHES, "titre")(id); }],
    ["badge", "Badges ouverts", "Les badges les plus ouverts", null], ["metier", "Métiers ouverts", "Les métiers les plus ouverts", null],
    ["decouverte", "Découvertes ouvertes", "Les découvertes les plus ouvertes", function (id) { var x = (S.decouvertes || []).filter(function (e) { return e.id === id; })[0]; return x ? x.titre : id; }],
    ["sequence", "Séquences de découverte validées", "", null], ["copie", "Prompts copiés", "", null], ["recherche", "Recherches lancées", "", null], ["barometre", "Ouvertures du baromètre", "", null]
  ];
  var LIB_PERIODE = { 7: "7 jours", 30: "30 jours", 90: "90 jours", 365: "12 mois" };
  function libPeriode() { return LIB_PERIODE[jours]; }
  function periodes() {
    var g = h("div", { class: "tdb-periodes", role: "group", "aria-label": "Période observée" });
    [7, 30, 90, 365].forEach(function (j) {
      g.appendChild(h("button", { type: "button", class: "tdb-puce", "aria-pressed": String(j === jours), text: LIB_PERIODE[j], onclick: function () { if (j !== jours) { jours = j; charger(); } } }));
    });
    return g;
  }

  var CATS = [
    { id: "frequentation", nom: "Fréquentation", prive: true, rang: 2,
      valeur: function () { return total("site").visites; }, sous: function () { return "visites sur " + libPeriode(); },
      detail: function (z) {
        var t = total("site"), auj = lignes().filter(function (l) { return l[0] === D.aujourdhui && l[1] === "site"; })[0];
        var enLigne = (document.getElementById("nb-utilisateurs") || {}).textContent;
        z.appendChild(chiffres([[t.visites, "visites"], [t.vues, "pages vues"], [auj ? auj[4] : 0, "visites aujourd'hui"],
          [t.visites ? Math.round(t.vues / t.visites * 10) / 10 : 0, "pages vues par visite"], /^\d+$/.test(enLigne || "") ? [+enLigne, "connectés en ce moment"] : null,
          [sommeCles("recherche"), "recherches lancées"]]));
        z.appendChild(titre("Jour après jour")); z.appendChild(courbe("site"));
        z.appendChild(titre("Où vont les visites")); z.appendChild(barres(PAGES.concat(MODULES).map(function (p) { return [p[1], total(p[0]).visites]; }).sort(function (a, b) { return b[1] - a[1]; }), "visites"));
      } },
    { id: "pages", nom: "Pages vues", prive: true, rang: 2,
      valeur: vuesPages, sous: function () { return "consultations des pages du portail"; },
      detail: function (z) {
        z.appendChild(barres(PAGES.map(function (p) { var t = total(p[0]); return [p[1], t.vues, nb(t.visites) + " " + pluriel(t.visites, "visite", "visites")]; }), "vues"));
        z.appendChild(message("Une page vue est comptée à chaque affichage. Entre parenthèses : le nombre de visites pendant lesquelles la page a été ouverte au moins une fois."));
      } },
    { id: "modules", nom: "Modules", prive: true, rang: 2,
      valeur: vuesModules, sous: function () { return "ouvertures de modules"; },
      detail: function (z) {
        var clics = parCle("module");
        z.appendChild(barres(MODULES.map(function (m) { var t = total(m[0]); return [m[1], t.vues, nb(t.visites) + " " + pluriel(t.visites, "visite", "visites")]; })
          .concat(EXTERNES.map(function (m) { return [m[1], clics[m[0]] || 0, "ouvertures depuis le portail"]; })).sort(function (a, b) { return b[1] - a[1]; }), "ouvertures"));
        z.appendChild(message("Sismo est hébergé à part : seules ses ouvertures depuis le portail sont comptées, pas ce qui s'y passe ensuite."));
      } },
    { id: "actualites", nom: "Actualités",
      valeur: function () { return S.actus.length; }, sous: function () { return pluriel(S.actus.length, "article publié", "articles publiés"); },
      detail: function (z) {
        var lus = parCle("actu");
        z.appendChild(chiffres([[S.actus.length, "articles publiés", "../actualites/", "Toutes les actualités"], [Object.keys(compter(S.actus, "categorie")).length, "rubriques"],
          mesureVisible() ? [total("actualites").vues, "vues de la page Actualités"] : null, mesureVisible() ? [sommeCles("actu"), "articles ouverts"] : null]));
        z.appendChild(titre("Articles par rubrique")); z.appendChild(barres(versBarres(compter(S.actus, "categorie")), "articles"));
        if (mesureVisible()) { z.appendChild(titre("Les articles les plus ouverts, sur " + libPeriode()));
          z.appendChild(barres(S.actus.map(function (a) { return [a.titre, lus[a.id] || 0]; }).sort(function (a, b) { return b[1] - a[1]; }), "ouvertures")); }
      } },
    { id: "agenda", nom: "Agenda",
      valeur: function () { return avenir().length; }, sous: function () { return "rendez-vous à venir"; },
      detail: function (z) {
        var clics = parCle("rdv");
        z.appendChild(chiffres([[avenir().length, "rendez-vous à venir", "../agenda/", "Tous les événements"], [S.agenda.length, "rendez-vous au calendrier"],
          [act("evenements_proposes"), "événements proposés par les collaborateurs"], [act("evenements_retenus"), "propositions retenues"],
          mesureVisible() ? [sommeCles("rdv"), "rendez-vous ouverts"] : null]));
        z.appendChild(titre("Par type de rendez-vous")); z.appendChild(barres(versBarres(compter(S.agenda, "type"), TYPES_RDV), "rendez-vous"));
        if (mesureVisible() && Object.keys(clics).length) { z.appendChild(titre("Les rendez-vous les plus ouverts")); z.appendChild(barres(versBarres(clics), "ouvertures")); }
        z.appendChild(message("Le portail n'a pas encore d'inscription en ligne aux rendez-vous : le nombre d'inscrits ne peut donc pas être affiché. Il le sera dès qu'une inscription existera." + (S.agendaExemple ? " Les dates du calendrier sont pour l'instant des exemples." : "")));
      } },
    { id: "idees", nom: "Idées",
      valeur: function () { return act("idees_deposees"); }, sous: function () { return "idées déposées dans Eurêka"; },
      detail: function (z) {
        var parAppel = act("idees_par_appel") || {}, ouvertures = parCle("appel");
        z.appendChild(chiffres([[S.appels.length, "appels à idées", "../eureka/", "Ouvrir Eurêka"], [appelsOuverts().length, "appels ouverts en ce moment"],
          [act("idees_deposees"), "idées déposées"], [act("idees_publiees"), "idées publiées"], [act("soutiens"), "soutiens donnés"]]));
        z.appendChild(titre("Idées publiées par appel"));
        z.appendChild(barres(S.appels.map(function (a) { return [a.titre, parAppel[a.id] || 0, a.statut === "ouvert" ? "ouvert" : "clos"]; }).sort(function (a, b) { return b[1] - a[1]; }), "idées"));
        if (Object.keys(act("idees_par_suivi") || {}).length) { z.appendChild(titre("Où en sont les idées publiées")); z.appendChild(barres(versBarres(act("idees_par_suivi"), SUIVIS), "idées")); }
        if (mesureVisible() && Object.keys(ouvertures).length) { z.appendChild(titre("Appels ouverts depuis le portail")); z.appendChild(barres(versBarres(ouvertures, nomAppel), "ouvertures")); }
      } },
    { id: "projets", nom: "Projets",
      valeur: function () { return S.projets ? S.projets.total : null; }, sous: function () { return "projets innovants suivis"; },
      detail: function (z) {
        var p = S.projets;
        if (!p) { z.appendChild(h("p", { class: "tdb-vide", text: "Le portefeuille de projets n'a pas répondu. Réessayez dans un instant." })); return; }
        z.appendChild(chiffres([[p.total, "projets suivis"], [p.cours, "en cours"], [p.realises, "réalisés"], [p.etude, "à l'étude"]]));
        z.appendChild(titre("Répartition")); z.appendChild(barres([["En cours", p.cours], ["Réalisés", p.realises], ["À l'étude", p.etude]], "projets"));
        z.appendChild(message("Chiffres tirés du portefeuille de projets de Studio. En cours : projets en développement ou en déploiement. Les projets suspendus ou interrompus (" + nb(p.arret) + ") ne sont pas comptés."));
      } },
    { id: "ressources", nom: "Ressources",
      valeur: nbRessources, sous: function () { return "contenus à disposition"; },
      detail: function (z) {
        var seq = S.decouvertes.reduce(function (s, m) { return s + (m.sequences || []).length; }, 0), faites = parCle("sequence"), finies = parCle("decouverte-finie");
        z.appendChild(chiffres([[(S.prompts || 0) + (act("prompts_valides") || 0), "prompts dans Promptpédia", "../promptpedia/", "Ouvrir"], [S.termes, "termes au Glossaire", "../glossaire/", "Ouvrir"],
          [(S.pratiques || 0) + (act("partages_valides") || 0), "pratiques dans Éclaireurs", "../eclaireurs/", "Ouvrir"], [S.badges, "badges dans CertInno", "../certinno/", "Ouvrir"],
          [S.decouvertes.length, "découvertes (" + seq + " séquences)", "../decouverte/", "Ouvrir"]]));
        z.appendChild(titre("Contributions des collaborateurs"));
        z.appendChild(barres([["Prompts proposés", act("prompts_proposes"), nb(act("prompts_valides")) + " validés"], ["Pratiques partagées", act("partages_proposes"), nb(act("partages_valides")) + " validées"],
          ["Événements proposés", act("evenements_proposes"), nb(act("evenements_retenus")) + " retenus"], ["Idées déposées", act("idees_deposees"), nb(act("idees_publiees")) + " publiées"]], "contributions"));
        if (!mesureVisible()) return;
        z.appendChild(titre("Découvertes suivies, sur " + libPeriode()));
        z.appendChild(barres(S.decouvertes.map(function (m) {
          var n = 0, k; for (k in faites) if (k.indexOf(m.id + "-") === 0) n += faites[k];
          return [m.titre, n, nb(finies[m.id] || 0) + " " + pluriel(finies[m.id] || 0, "découverte terminée", "découvertes terminées")];
        }), "séquences validées"));
      } },
    { id: "consultations", nom: "Consultations", prive: true, rang: 2,
      valeur: function () { return TYPES.reduce(function (t, x) { return t + sommeCles(x[0]); }, 0); }, sous: function () { return "contenus ouverts sur " + libPeriode(); },
      detail: function (z) {
        z.appendChild(barres(TYPES.map(function (x) { return [x[1], sommeCles(x[0])]; }).sort(function (a, b) { return b[1] - a[1]; }), "ouvertures"));
        TYPES.forEach(function (x) {
          var m = parCle(x[0]); if (!Object.keys(m).length || !x[2]) return;
          z.appendChild(titre(x[2])); z.appendChild(barres(versBarres(m, x[3]).slice(0, 8), "ouvertures"));
        });
        z.appendChild(message("Chaque ouverture d'un contenu compte pour 1 : un article, un rendez-vous, un appel à idées, un prompt, une pratique, un badge, un métier, une découverte."));
      } },
    { id: "traiter", nom: "À traiter", admin: true, rang: 2,
      valeur: function () { var a = D && D.a_traiter; return a ? a.idees + a.prompts + a.partages + a.evenements : null; }, sous: function () { return "propositions en attente"; },
      detail: function (z) {
        var a = D.a_traiter;
        z.appendChild(chiffres([[a.idees, "idées à relire", "../eureka/", "Ouvrir Eurêka"], [a.prompts, "prompts à valider", "../promptpedia/", "Ouvrir Promptpédia"],
          [a.partages, "pratiques à valider", "../eclaireurs/", "Ouvrir Éclaireurs"], [a.evenements, "événements à examiner", "../agenda/", "Ouvrir l'agenda"]]));
        z.appendChild(message("Cette catégorie n'est visible que des administrateurs connectés."));
      } }
  ];
  var INTROS = {
    frequentation: "Combien de visites le portail et ses modules ont reçues, et comment elles évoluent.",
    pages: "Les pages du portail les plus consultées.", modules: "Les modules les plus ouverts.", consultations: "Les contenus que les collaborateurs ouvrent, module par module.",
    actualites: "Ce qui est publié, et ce qui est lu.", agenda: "Les rendez-vous de l'innovation et les événements proposés.",
    idees: "Les appels à idées d'Eurêka et ce qu'ils recueillent.", projets: "Les projets innovants suivis par l'équipe.",
    ressources: "Ce que les modules mettent à disposition, et ce que les collaborateurs y apportent.", traiter: "Ce qui attend une décision de l'équipe."
  };

  /* ---------- Affichage ---------- */
  function visibles() {
    var l = CATS.filter(function (c) { return c.admin ? !!(D && D.a_traiter) : !c.prive || mesureVisible(); });
    return l.filter(function (c) { return !c.rang; }).concat(l.filter(function (c) { return c.rang === 2; }));
  }
  function afficher() {
    var cats = visibles();
    if (!cats.some(function (c) { return c.id === choix; })) choix = cats[0].id;
    elCats.textContent = "";
    [1, 2].forEach(function (rang) {
      var ligne = cats.filter(function (c) { return (c.rang || 1) === rang; });
      if (!ligne.length) return;
      var rangee = h("div", { class: "tdb-rangee", role: "presentation" });
      rangee.style.setProperty("--colonnes", String(ligne.length));
      ligne.forEach(function (c) {
        var v = c.valeur();
        rangee.appendChild(h("button", { type: "button", class: "tdb-cat", role: "tab", id: "cat-" + c.id, "aria-selected": String(c.id === choix), "aria-controls": "detail", tabindex: c.id === choix ? "0" : "-1",
          onclick: function () { choisir(c.id, true); } }, [
          h("span", { class: "tdb-cat-picto" }, [picto(c.id)]), h("span", { class: "tdb-cat-nom", text: c.nom }),
          h("span", { class: "tdb-cat-valeur", text: nb(v) }), h("span", { class: "tdb-cat-sous", text: c.sous() }),
          c.id === "traiter" && v ? h("span", { class: "tdb-cat-alerte", "aria-hidden": "true", text: "!" }) : null
        ]));
      });
      elCats.appendChild(rangee);
    });
    if (boutonReglage && D) boutonReglage.textContent = D.frequentation_publique ? "Réserver la fréquentation à l'équipe" : "Ouvrir la fréquentation à tous";
    afficherDetail();
  }
  function boutonsCats() { return Array.prototype.slice.call(elCats.querySelectorAll(".tdb-cat")); }
  function afficherDetail() {
    var c = CATS.filter(function (x) { return x.id === choix; })[0];
    elBulle.hidden = true; elDetail.textContent = ""; elDetail.setAttribute("aria-labelledby", "cat-" + c.id);
    elDetail.appendChild(h("div", { class: "tdb-tete" }, [h("div", null, [h("h2", { text: c.nom }), h("p", { class: "tdb-intro", text: INTROS[c.id] })]), c.prive ? periodes() : null]));
    if (c.prive && !lignes().length) { elDetail.appendChild(sansDonnees()); return; }
    try { c.detail(elDetail); } catch (e) { elDetail.appendChild(h("p", { class: "tdb-vide", text: "Cette catégorie n'a pas pu être affichée." })); }
  }
  function choisir(id, souris) {
    choix = id;
    boutonsCats().forEach(function (b) { var oui = b.id === "cat-" + id; b.setAttribute("aria-selected", String(oui)); b.tabIndex = oui ? 0 : -1; if (oui && !souris) b.focus(); });
    afficherDetail();
    if (window.EIMesure) window.EIMesure.noter("tableau", id);
    if (souris && window.innerWidth < 820) elDetail.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  elCats.addEventListener("keydown", function (e) {
    var cats = visibles(), i = cats.map(function (c) { return c.id; }).indexOf(choix), n = cats.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") i = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i = (i - 1 + n) % n;
    else if (e.key === "Home") i = 0; else if (e.key === "End") i = n - 1; else return;
    e.preventDefault(); choisir(cats[i].id, false);
  });
  window.addEventListener("scroll", function () { elBulle.hidden = true; }, { passive: true });

  /* ---------- Administrateur : chiffres complets et réglage d'ouverture ---------- */
  function brancherAdmin() {
    if (!window.EIAdmin) return;
    var acces = document.getElementById("acces-admin");
    if (acces) acces.addEventListener("click", function (e) { if (e.target.closest("a")) { e.preventDefault(); window.EIAdmin.ouvrirConnexion(); } });
    window.EIAdmin.surSession(function (session, client) {
      if (acces) acces.hidden = !!session;
      if (!session || !client || clientAdmin) return;
      clientAdmin = client;
      boutonReglage = window.EIAdmin.action("Ouvrir la fréquentation à tous", function () {
        if (!D) return;
        var ouvrir = !D.frequentation_publique;
        client.from("mesure_reglage").update({ frequentation_publique: ouvrir, modifie_le: new Date().toISOString(), modifie_par: window.EIAdmin.email() }).eq("id", true).then(function (r) {
          if (r.error) return window.EIAdmin.message("Le réglage n'a pas pu être enregistré.", true);
          window.EIAdmin.message(ouvrir ? "La fréquentation est maintenant visible de tous." : "La fréquentation est de nouveau réservée à l'équipe.");
          charger();
        });
      });
      charger();
    });
  }

  /* ---------- Baromètre de l'innovation : fenêtre alimentée par data/barometre.json ---------- */
  (function () {
    var bouton = document.getElementById("ouvrir-barometre"), fen = document.getElementById("fenetre-barometre"), corps = document.getElementById("barometre-corps");
    if (!bouton || !fen || !fen.showModal) return;
    var charge = false;
    /* Radar : un axe par réponse, de 0 à 100 % des répondants. Sans résultats, seule la grille est tracée. */
    function radar(liste, publie, nom) {
      var n = liste.length, L = 340, H = 290, cx = L / 2, cy = H / 2, R = 92;
      function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; }
      function part(i) { return Math.max(0, Math.min(100, Number(liste[i].part) || 0)) / 100; }
      function trace(v) { return liste.map(function (_, i) { var q = pt(i, typeof v === "function" ? v(i) : v); return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
      var s = svg("svg", { viewBox: "0 0 " + L + " " + H, role: "img", class: "baro-radar",
        "aria-label": nom + (publie ? " : " + liste.map(function (x) { return x.libelle + " " + x.part + " %"; }).join(" ; ") : " : résultats à venir") });
      [0.25, 0.5, 0.75, 1].forEach(function (v) { s.appendChild(svg("polygon", { class: v === 1 ? "anneau bord" : "anneau", points: trace(v) })); });
      liste.forEach(function (x, i) {
        var bout = pt(i, 1), lab = pt(i, 1.2), mots = String(x.court || x.libelle).split(" "), mi = Math.ceil(mots.length / 2);
        var lignes = mots.length > 1 ? [mots.slice(0, mi).join(" "), mots.slice(mi).join(" ")] : [mots[0]];
        s.appendChild(svg("line", { class: "rayon", x1: cx, y1: cy, x2: bout[0], y2: bout[1] }));
        var t = svg("text", { class: "axe", x: lab[0], y: lab[1] - (lignes.length - 1) * 6 + 4, "text-anchor": Math.abs(lab[0] - cx) < 8 ? "middle" : lab[0] > cx ? "start" : "end" });
        lignes.forEach(function (l, k) { var ts = svg("tspan", { x: lab[0], dy: k ? 13 : 0 }); ts.textContent = l; t.appendChild(ts); });
        s.appendChild(t);
      });
      if (publie) {
        s.appendChild(svg("polygon", { class: "forme", points: trace(part) }));
        liste.forEach(function (x, i) {
          var q = pt(i, part(i)), c = svg("circle", { class: "sommet", cx: q[0], cy: q[1], r: 4.5 }), ti = svg("title");
          ti.textContent = x.libelle + " : " + x.part + " %"; c.appendChild(ti); s.appendChild(c);
        });
      } else {
        var att = svg("text", { class: "attente", x: cx, y: cy + 4, "text-anchor": "middle" }); att.textContent = "À venir"; s.appendChild(att);
      }
      return s;
    }
    function bloc(t, question, liste, publie) {
      liste = liste || [];
      var s = h("section", { class: "baro-bloc" }, [h("h3", { text: t }), h("p", { class: "baro-question", text: question })]);
      if (liste.length >= 3) s.appendChild(radar(liste, publie, t));
      s.appendChild(h("ol", { class: "baro-themes" }, liste.map(function (x) {
        return h("li", null, [h("span", { text: x.libelle }), h("b", { text: publie ? nb(x.part) + " %" : "–" })]);
      })));
      return s;
    }
    function remplir(d) {
      corps.textContent = "";
      if (!d) { corps.appendChild(h("p", { class: "tdb-vide", text: "Le baromètre n'a pas pu être chargé." })); return; }
      var pub = !!d.publie;
      corps.appendChild(h("p", { class: "baro-chapeau", text: pub ? d.periode + " · " + nb(d.repondants) + " " + pluriel(d.repondants, "répondant", "répondants") : "L'enquête interne n'a pas encore eu lieu. Voici ce que le baromètre mesurera ; les deux radars se rempliront dès que les résultats seront connus." }));
      corps.appendChild(h("div", { class: "baro-deux" }, [
        bloc("Les pratiques innovantes", (d.pratiques || {}).question, (d.pratiques || {}).reponses, pub),
        bloc("La vision de l'innovation", (d.vision || {}).question, (d.vision || {}).reponses, pub)]));
    }
    function quitter() { if (window.Fenetre) window.Fenetre.fermer(fen, function () { fen.close(); }); else fen.close(); }
    bouton.addEventListener("click", function () {
      fen.showModal();
      if (window.Fenetre) window.Fenetre.ouvrir(fen, bouton);
      if (window.EIMesure) window.EIMesure.noter("barometre", "ouvert");
      if (!charge) { charge = true; json("../data/barometre.json").then(remplir); }
    });
    Array.prototype.forEach.call(fen.querySelectorAll("[data-fermer]"), function (b) { b.addEventListener("click", quitter); });
    fen.addEventListener("click", function (e) { if (e.target === fen) quitter(); });
    fen.addEventListener("close", function () { if (window.Fenetre) window.Fenetre.liberer(); });
  })();

  elDetail.appendChild(h("p", { class: "tdb-vide", text: "Chargement des chiffres…" }));
  Promise.all([lireContenus(), lireBase()]).then(function (r) { D = r[1]; afficher(); brancherAdmin(); });
})();
