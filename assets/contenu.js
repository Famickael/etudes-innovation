/* Contenu éditable du portail (CMS intégré).
   La page index.html porte le contenu d'origine ; l'espace admin enregistre un document JSON
   dans la table Supabase « portail_contenu », que le portail applique par-dessus au chargement.
   Tout est inséré en texte (jamais en HTML) et les liens sont contrôlés. */
(function () {
  "use strict";
  var SVG = "http://www.w3.org/2000/svg";
  var ETATS = ["affiche", "nouveau", "en-cours", "masque"];

  function txt(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function chaine(v, max) { return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
  function lienValide(l) {
    return typeof l === "string" && l.indexOf("..") < 0 &&
      (/^https:\/\/[^\s"'<>]+$/.test(l) || /^\.\/[A-Za-z0-9_\-\/.]*$/.test(l));
  }
  /* Studio est servi par le portail (studio/) : un contenu publié avant son import garde l'ancienne adresse. */
  function lienActuel(l) { return l === "https://famickael.github.io/atelier-smi-innovation/" ? "./studio/" : l; }
  function logoValide(l) { return typeof l === "string" && /^assets\/[A-Za-z0-9_\-]+\.svg$/.test(l); }
  function videoLocale(l) { return lienValide(l) && /^\.\/.+\.(mp4|webm)$/i.test(l); }
  function identifiant(v) {
    return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  }

  /* Lit le contenu d'une page du portail (document courant ou page d'origine analysée). */
  function extraire(doc) {
    var outils = [].map.call(doc.querySelectorAll(".outils > .outil"), function (li) {
      var c = li.querySelector(".carreau"), nom = li.querySelector(".nom"), img = li.querySelector(".symbole");
      var bulle = li.querySelector(".bulle"), fort = bulle && bulle.querySelector("strong");
      var nt = nom && nom.querySelector(".nom-texte");
      var nomTexte = nt ? txt(nt) : nom && nom.firstChild && nom.firstChild.nodeType === 3 ? nom.firstChild.textContent.trim() : txt(nom);
      var bt = txt(bulle), ft = txt(fort);
      if (ft && bt.indexOf(ft) === 0) bt = bt.slice(ft.length).trim();
      return {
        id: li.getAttribute("data-outil") || identifiant(nomTexte),
        nom: nomTexte, fonction: txt(li.querySelector(".fonction")),
        lien: (c && c.getAttribute("href")) || "", logo: (img && img.getAttribute("src")) || "",
        bulleTitre: ft, bulleTexte: bt,
        etat: li.classList.contains("outil-en-cours") ? "en-cours" : li.querySelector(".nouveau") ? "nouveau" : "affiche",
        verrou: !!li.querySelector(".i-verrou")
      };
    });
    var cadre = doc.querySelector(".video-cadre"), film = cadre && cadre.querySelector("video");
    return {
      v: 1,
      presentation: {
        titre: txt(doc.getElementById("presentation-titre")),
        paragraphes: [].map.call(doc.querySelectorAll(".presentation-texte p"), txt),
        videoLegende: txt(doc.querySelector(".video figcaption")),
        videoLien: (film && film.getAttribute("src")) || (cadre && cadre.getAttribute("href")) || ""
      },
      outils: outils,
      reperes: {
        titre: txt(doc.getElementById("reperes-titre")),
        items: [].map.call(doc.querySelectorAll(".reperes-liste .repere"), function (li) {
          return { titre: txt(li.querySelector("h3")), texte: txt(li.querySelector("p")) };
        })
      },
      pied: txt(doc.getElementById("pied-texte")),
      textes: lireTextes(doc)
    };
  }

  /* Textes libres : tout élément marqué data-texte="cle" est modifiable en mode administrateur,
     sur l'accueil comme sur les autres pages du portail (une même clé = un même texte). */
  function cleTexte(k) { return typeof k === "string" && /^[a-z0-9][a-z0-9-]{0,59}$/.test(k); }
  function lireTextes(doc) {
    var t = {};
    [].forEach.call(doc.querySelectorAll("[data-texte]"), function (e) {
      var k = e.getAttribute("data-texte");
      if (cleTexte(k)) t[k] = txt(e);
    });
    return t;
  }
  function normaliserTextes(t) {
    var r = {}, n = 0;
    if (t && typeof t === "object") Object.keys(t).forEach(function (k) {
      var v = chaine(t[k], 1500);
      if (cleTexte(k) && v && n < 300) { r[k] = v; n++; }
    });
    return r;
  }
  function appliquerTextes(doc, textes) {
    var t = normaliserTextes(textes);
    [].forEach.call(doc.querySelectorAll("[data-texte]"), function (e) {
      var v = t[e.getAttribute("data-texte")];
      if (v) e.textContent = v;
    });
  }

  /* Ramène un document quelconque au format attendu, avec des longueurs bornées. */
  function normaliser(c) {
    c = c && typeof c === "object" ? c : {};
    var p = c.presentation || {}, r = c.reperes || {}, vus = {};
    return {
      v: 1,
      presentation: {
        titre: chaine(p.titre, 120),
        paragraphes: (Array.isArray(p.paragraphes) ? p.paragraphes : []).map(function (t) { return chaine(t, 1200); }).filter(Boolean).slice(0, 6),
        videoLegende: chaine(p.videoLegende, 200),
        videoLien: lienValide(p.videoLien) ? p.videoLien : ""
      },
      outils: (Array.isArray(c.outils) ? c.outils : []).map(function (o) {
        o = o || {};
        return {
          id: identifiant(o.id || o.nom), nom: chaine(o.nom, 40), fonction: chaine(o.fonction, 80),
          lien: lienValide(o.lien) ? lienActuel(o.lien) : "", logo: logoValide(o.logo) ? o.logo : "assets/symbole.svg",
          bulleTitre: chaine(o.bulleTitre, 80), bulleTexte: chaine(o.bulleTexte, 600),
          etat: ETATS.indexOf(o.etat) >= 0 ? o.etat : "affiche", verrou: !!o.verrou
        };
      }).filter(function (o) { if (!o.id || !o.nom || vus[o.id]) return false; vus[o.id] = 1; return true; }).slice(0, 24),
      reperes: {
        titre: chaine(r.titre, 120),
        items: (Array.isArray(r.items) ? r.items : []).map(function (i) {
          i = i || {}; return { titre: chaine(i.titre, 80), texte: chaine(i.texte, 500) };
        }).filter(function (i) { return i.titre || i.texte; }).slice(0, 8)
      },
      pied: chaine(c.pied, 300),
      textes: normaliserTextes(c.textes)
    };
  }

  function el(doc, balise, classe, texte) {
    var e = doc.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function verrou(doc) {
    var s = doc.createElementNS(SVG, "svg");
    s.setAttribute("class", "i-verrou"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    var r = doc.createElementNS(SVG, "rect");
    r.setAttribute("x", "5"); r.setAttribute("y", "11"); r.setAttribute("width", "14"); r.setAttribute("height", "10"); r.setAttribute("rx", "2");
    var p = doc.createElementNS(SVG, "path"); p.setAttribute("d", "M8 11V7.5a4 4 0 0 1 8 0V11");
    s.appendChild(r); s.appendChild(p); return s;
  }

  /* edition = vrai : rendu pour le mode admin (carreau non cliquable, outils masqués visibles). */
  function creerOutil(doc, o, racine, edition) {
    var enCours = o.etat === "en-cours" || (!edition && !o.lien);
    var li = el(doc, "li", "outil" + (enCours ? " outil-en-cours" : "") + (edition && o.etat === "masque" ? " outil-masque" : ""));
    li.setAttribute("data-outil", o.id);
    var idBulle = "bulle-" + o.id, c;
    if (edition) c = el(doc, "div", "carreau");
    else if (enCours) { c = el(doc, "div", "carreau"); c.setAttribute("aria-disabled", "true"); }
    else {
      c = el(doc, "a", "carreau"); c.setAttribute("href", o.lien);
      if (/^https:/.test(o.lien)) { c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener noreferrer"); }
    }
    if (o.bulleTexte) c.setAttribute("aria-describedby", idBulle);
    var img = el(doc, "img", "symbole");
    img.setAttribute("src", (racine || "") + o.logo); img.setAttribute("alt", ""); img.setAttribute("width", "64"); img.setAttribute("height", "64");
    var nom = el(doc, "span", "nom");
    nom.appendChild(el(doc, "span", "nom-texte", o.nom));
    if (o.verrou) { nom.appendChild(verrou(doc)); nom.appendChild(el(doc, "span", "lecteur", ", accès sur identifiant")); }
    if (edition && o.etat === "masque") nom.appendChild(el(doc, "span", "en-cours", "Masqué"));
    else if (enCours) nom.appendChild(el(doc, "span", "en-cours", "En cours"));
    else if (o.etat === "nouveau") nom.appendChild(el(doc, "span", "nouveau", "Nouveau"));
    c.appendChild(img); c.appendChild(nom); c.appendChild(el(doc, "span", "fonction", o.fonction));
    li.appendChild(c);
    if (o.bulleTexte) {
      var b = el(doc, "span", "bulle"); b.setAttribute("role", "tooltip"); b.id = idBulle;
      if (o.bulleTitre) b.appendChild(el(doc, "strong", null, o.bulleTitre));
      b.appendChild(doc.createTextNode(" " + o.bulleTexte));
      li.appendChild(b);
    }
    return li;
  }

  /* Applique un document de contenu sur la page. Les carreaux présents dans la page
     mais inconnus du document sont conservés à la fin (outil ajouté depuis). */
  function appliquer(doc, brut) {
    var c = normaliser(brut), p = c.presentation, e;

    if (p.titre && (e = doc.getElementById("presentation-titre"))) e.textContent = p.titre;
    var bloc = doc.querySelector(".presentation-texte");
    if (bloc && p.paragraphes.length) {
      [].forEach.call(bloc.querySelectorAll("p"), function (x) { x.remove(); });
      p.paragraphes.forEach(function (t) { bloc.appendChild(el(doc, "p", null, t)); });
    }
    if (p.videoLegende && (e = doc.querySelector(".video figcaption"))) e.textContent = p.videoLegende;
    var cadre = doc.querySelector(".video-cadre");
    if (cadre && p.videoLien) {
      var neuf;
      if (videoLocale(p.videoLien)) {
        neuf = el(doc, "div", "video-cadre");
        var film = el(doc, "video"); film.setAttribute("src", p.videoLien); film.setAttribute("controls", ""); film.setAttribute("preload", "metadata");
        neuf.appendChild(film);
      } else {
        neuf = el(doc, "a", "video-cadre");
        neuf.setAttribute("href", p.videoLien); neuf.setAttribute("target", "_blank"); neuf.setAttribute("rel", "noopener noreferrer");
        neuf.setAttribute("aria-label", "Voir la vidéo (nouvel onglet)");
        var lecture = cadre.querySelector(".video-lecture");
        if (lecture) neuf.appendChild(lecture.cloneNode(true));
      }
      cadre.parentNode.replaceChild(neuf, cadre);
    }

    var liste = doc.querySelector(".outils");
    if (liste && c.outils.length) {
      var connus = {};
      c.outils.forEach(function (o) { connus[o.id] = 1; });
      var gardes = [].filter.call(liste.children, function (li) { return !connus[li.getAttribute("data-outil")]; });
      while (liste.firstChild) liste.removeChild(liste.firstChild);
      c.outils.forEach(function (o) { if (o.etat !== "masque") liste.appendChild(creerOutil(doc, o)); });
      gardes.forEach(function (li) { liste.appendChild(li); });
      [].forEach.call(liste.children, function (li, i) { li.style.setProperty("--ordre", i + 1); });
    }
    if ((e = doc.getElementById("nb-outils"))) e.textContent = doc.querySelectorAll(".outils > .outil:not(.outil-en-cours)").length;

    if (c.reperes.titre && (e = doc.getElementById("reperes-titre"))) e.textContent = c.reperes.titre;
    var reperes = doc.querySelector(".reperes-liste");
    if (reperes && c.reperes.items.length) {
      while (reperes.firstChild) reperes.removeChild(reperes.firstChild);
      c.reperes.items.forEach(function (i) {
        var li = el(doc, "li", "repere");
        li.appendChild(el(doc, "h3", null, i.titre)); li.appendChild(el(doc, "p", null, i.texte));
        reperes.appendChild(li);
      });
    }
    if (c.pied && (e = doc.getElementById("pied-texte"))) e.textContent = c.pied;
    appliquerTextes(doc, c.textes);
  }

  /* Lit le document publié (lecture publique, sans connexion). Rend null s'il n'y en a pas. */
  function lirePublie(cfg) {
    return fetch(cfg.supabaseUrl + "/rest/v1/portail_contenu?cle=eq.portail&select=data,updated_at", {
      headers: { apikey: cfg.supabaseKey, Accept: "application/json" }, cache: "no-store"
    }).then(function (r) {
      if (!r.ok) throw new Error("lecture " + r.status);
      return r.json();
    }).then(function (lignes) { return lignes && lignes[0] ? lignes[0] : null; });
  }

  window.EIContenu = {
    extraire: extraire, normaliser: normaliser, appliquer: appliquer, lirePublie: lirePublie, creerOutil: creerOutil,
    lienValide: lienValide, logoValide: logoValide, identifiant: identifiant,
    lireTextes: lireTextes, appliquerTextes: appliquerTextes
  };
})();
