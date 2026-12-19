/* Glossaire : affichage, recherche, filtres par domaine, alphabet, liens entre termes.
   Les données sont dans termes.js. Aucune donnée n'est envoyée ni conservée. */
(function () {
  "use strict";
  var DOMAINES = window.GLOSSAIRE_DOMAINES || [], TERMES = window.GLOSSAIRE_TERMES || [];
  var $ = function (id) { return document.getElementById(id); };
  var LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  var DOM = {};
  DOMAINES.forEach(function (d) { DOM[d.id] = d; });

  function simplifier(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'"); }
  function cle(t) { return simplifier(t).replace(/&/g, " et ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function el(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function svg(chemins) {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    chemins.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }

  /* ----- Préparation : identifiant, lettre, texte de recherche, tri alphabétique ----- */
  var PAR_CLE = {};
  TERMES.forEach(function (t) {
    t.id = cle(t.t);
    t.lettre = simplifier(t.t).replace(/[^a-z]/g, "").charAt(0).toUpperCase() || "#";
    t.cherche = simplifier(t.t + " " + (t.s || "") + " " + t.x);
    t.titre = simplifier(t.t + " " + (t.s || ""));
    PAR_CLE[t.id] = t;
  });
  TERMES.sort(function (a, b) { return a.t.localeCompare(b.t, "fr", { sensitivity: "base" }); });

  var etat = { domaine: "", q: "" };

  /* ----- Indicateurs ----- */
  $("nb-termes").textContent = TERMES.length;
  $("nb-sigles").textContent = TERMES.filter(function (t) { return /\b[A-ZÀ-Ü][A-ZÀ-Ü&+-]{1,}\b/.test(t.t + " " + (t.s || "")); }).length;

  /* ----- Puces des domaines ----- */
  function dessinerPuces() {
    var zone = $("puces-domaines");
    zone.textContent = "";
    [{ id: "", nom: "Tous les domaines" }].concat(DOMAINES).forEach(function (d) {
      var b = el("button", "puce");
      b.type = "button";
      b.setAttribute("aria-pressed", String(etat.domaine === d.id));
      if (d.id) b.appendChild(el("span", "pastille d-" + d.id));
      b.appendChild(el("span", null, d.nom));
      b.appendChild(el("span", "nb", String(d.id ? TERMES.filter(function (t) { return t.d === d.id; }).length : TERMES.length)));
      if (d.bulle) {
        var bulle = el("span", "bulle");
        bulle.setAttribute("role", "tooltip"); bulle.id = "bulle-d-" + d.id;
        bulle.appendChild(el("strong", null, d.nom)); bulle.appendChild(document.createTextNode(d.bulle));
        b.appendChild(bulle); b.setAttribute("aria-describedby", bulle.id);
      }
      b.addEventListener("click", function () { etat.domaine = d.id; dessiner(); });
      /* La bulle s'ouvre vers la gauche quand la puce est près du bord droit. */
      var placer = function () { b.classList.toggle("bulle-a-droite", b.getBoundingClientRect().left + 270 > document.documentElement.clientWidth); };
      b.addEventListener("mouseenter", placer); b.addEventListener("focus", placer);
      zone.appendChild(b);
    });
  }

  /* ----- Surlignage du mot cherché (sans accents) ----- */
  function surligner(parent, texte, q) {
    if (!q) { parent.appendChild(document.createTextNode(texte)); return; }
    var simple = simplifier(texte), i = 0, pos;
    if (simple.length !== texte.length) { parent.appendChild(document.createTextNode(texte)); return; }
    while ((pos = simple.indexOf(q, i)) !== -1) {
      if (pos > i) parent.appendChild(document.createTextNode(texte.slice(i, pos)));
      parent.appendChild(el("mark", null, texte.slice(pos, pos + q.length)));
      i = pos + q.length;
    }
    parent.appendChild(document.createTextNode(texte.slice(i)));
  }

  /* ----- Une carte ----- */
  function carte(t, q) {
    var li = el("li", "terme");
    li.id = "mot-" + t.id;
    var tete = el("div", "terme-tete"), bloc = el("div");
    var h = el("h3"); surligner(h, t.t, q); bloc.appendChild(h);
    if (t.s) { var s = el("p", "terme-sigle"); surligner(s, t.s, q); bloc.appendChild(s); }
    tete.appendChild(bloc); li.appendChild(tete);

    var def = el("p", "terme-def"); surligner(def, t.x, q); li.appendChild(def);

    var d = DOM[t.d];
    if (d) {
      var dom = el("button", "terme-domaine");
      dom.type = "button";
      dom.appendChild(el("span", "pastille d-" + d.id)); dom.appendChild(document.createTextNode(d.nom));
      dom.setAttribute("aria-label", "Domaine : " + d.nom + ". Afficher les termes de ce domaine");
      dom.addEventListener("click", function () { etat.domaine = d.id; etat.q = ""; $("champ-recherche").value = ""; dessiner(); window.scrollTo(0, 0); });
      li.appendChild(dom);
    }
    var liens = (t.v || []).map(function (n) { return PAR_CLE[cle(n)]; }).filter(Boolean);
    if (liens.length) {
      var voir = el("p", "terme-voir");
      voir.appendChild(el("span", null, "Voir aussi"));
      liens.forEach(function (c) { var a = el("a", null, c.t); a.href = "#mot-" + c.id; voir.appendChild(a); });
      li.appendChild(voir);
    }
    var lien = el("button", "terme-lien");
    lien.type = "button";
    lien.setAttribute("aria-label", "Copier le lien vers la définition de " + t.t);
    lien.appendChild(svg(["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]));
    var bulle = el("span", "bulle"); bulle.setAttribute("role", "tooltip");
    bulle.appendChild(el("strong", null, "Copier le lien")); bulle.appendChild(document.createTextNode("Pour partager cette définition avec un collègue."));
    lien.appendChild(bulle);
    lien.addEventListener("click", function () { copier(location.origin + location.pathname + "#mot-" + t.id); });
    li.appendChild(lien);
    return li;
  }

  /* ----- Liste ----- */
  function dessiner() {
    var q = simplifier(etat.q).trim();
    var visibles = TERMES.filter(function (t) {
      return (!etat.domaine || t.d === etat.domaine) && (!q || t.cherche.indexOf(q) !== -1);
    });
    if (q) {
      /* Les termes dont le nom ou le sigle contient le mot cherché passent avant ceux dont seule la définition le contient. */
      visibles.sort(function (a, b) {
        var ra = a.titre.indexOf(q) === 0 ? 0 : a.titre.indexOf(q) !== -1 ? 1 : 2, rb = b.titre.indexOf(q) === 0 ? 0 : b.titre.indexOf(q) !== -1 ? 1 : 2;
        return ra - rb || a.t.localeCompare(b.t, "fr", { sensitivity: "base" });
      });
    }
    var liste = $("liste");
    liste.textContent = "";
    var presentes = {};
    if (q) {
      var ul = el("ul", "grille");
      visibles.forEach(function (t) { ul.appendChild(carte(t, q)); });
      liste.appendChild(ul);
    } else {
      var section, grille, courante = "";
      visibles.forEach(function (t) {
        if (t.lettre !== courante) {
          courante = t.lettre; presentes[courante] = true;
          section = el("section", "lettre"); section.id = "lettre-" + courante;
          var h = el("h2", null, courante); h.id = "titre-" + courante; section.setAttribute("aria-labelledby", h.id);
          grille = el("ul", "grille");
          section.appendChild(h); section.appendChild(grille); liste.appendChild(section);
        }
        grille.appendChild(carte(t, ""));
      });
    }
    /* Alphabet : masqué pendant une recherche (les résultats sont triés par pertinence). */
    var alpha = $("alphabet");
    alpha.textContent = ""; alpha.hidden = !!q || !visibles.length;
    LETTRES.forEach(function (l) {
      var e;
      if (presentes[l]) { e = el("a", null, l); e.href = "#lettre-" + l; e.setAttribute("aria-label", "Lettre " + l); }
      else { e = el("span", null, l); e.setAttribute("aria-hidden", "true"); }
      alpha.appendChild(e);
    });
    $("vide").hidden = visibles.length > 0;
    var msg = $("etat");
    msg.textContent = "";
    var n = visibles.length, texte = n + (n > 1 ? " termes" : " terme");
    if (etat.domaine && DOM[etat.domaine]) texte += " dans « " + DOM[etat.domaine].nom + " »";
    if (q) texte += " pour « " + etat.q.trim() + " »";
    msg.appendChild(document.createTextNode(texte + (etat.domaine || q ? ". " : "")));
    if (etat.domaine || q) {
      var tout = el("button", null, "Tout afficher"); tout.type = "button";
      tout.addEventListener("click", function () { reinitialiser(); dessiner(); $("champ-recherche").focus(); });
      msg.appendChild(tout);
    }
    dessinerPuces();
  }
  function reinitialiser() { etat.domaine = ""; etat.q = ""; $("champ-recherche").value = ""; }

  /* ----- Aller à un terme (lien « Voir aussi », lien partagé, mot au hasard) ----- */
  var minuterie;
  function allerA(id, focus) {
    if (!PAR_CLE[id]) return false;
    if (!$("mot-" + id)) { reinitialiser(); dessiner(); }
    var cible = $("mot-" + id);
    if (!cible) return false;
    document.querySelectorAll(".terme.cible").forEach(function (c) { c.classList.remove("cible"); });
    cible.classList.add("cible");
    cible.scrollIntoView({ block: "start" });
    if (focus) { cible.setAttribute("tabindex", "-1"); cible.focus({ preventScroll: true }); }
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { cible.classList.remove("cible"); }, 4000);
    return true;
  }
  function selonAdresse() {
    var m = /^#mot-(.+)$/.exec(decodeURIComponent(location.hash || ""));
    if (m) allerA(m[1], false);
  }
  $("liste").addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".terme-voir a");
    if (!a) return;
    e.preventDefault();
    var id = a.getAttribute("href").replace("#mot-", "");
    if (allerA(id, true)) history.replaceState(null, "", "#mot-" + id);
  });
  window.addEventListener("hashchange", selonAdresse);

  $("hasard").addEventListener("click", function () {
    var t = TERMES[Math.floor(Math.random() * TERMES.length)];
    reinitialiser(); dessiner();
    if (allerA(t.id, true)) history.replaceState(null, "", "#mot-" + t.id);
  });

  /* ----- Recherche ----- */
  var attente;
  var rechercheNotee = false;
  $("champ-recherche").addEventListener("input", function (e) {
    if (!rechercheNotee && e.target.value.trim().length >= 3) { rechercheNotee = true; if (window.EIMesure) window.EIMesure.noter("recherche", "glossaire"); }
    clearTimeout(attente);
    var v = e.target.value;
    attente = setTimeout(function () { etat.q = v; dessiner(); }, 120);
  });

  /* ----- Copier un lien ----- */
  var minuterieToast;
  function toast(texte) {
    var t = $("toast");
    t.textContent = texte; t.classList.add("visible");
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(function () { t.classList.remove("visible"); }, 2400);
  }
  function copier(texte) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texte).then(function () { toast("Lien copié"); }, function () { toast("Copie impossible : " + texte); });
    } else { toast("Copie impossible sur ce navigateur"); }
  }

  /* ----- Retour en haut ----- */
  var haut = $("haut");
  window.addEventListener("scroll", function () { haut.hidden = window.scrollY < 600; }, { passive: true });
  haut.addEventListener("click", function () { window.scrollTo(0, 0); $("champ-recherche").focus({ preventScroll: true }); });

  dessiner();
  selonAdresse();

  /* ----- Présence ----- */
  if (window.EIPresence) {
    window.EIPresence.rejoindre("glossaire", function (r) { $("nb-util").textContent = r.total; }, { cheminVendor: "../assets/vendor/" })
      .catch(function () {});
  }
})();
