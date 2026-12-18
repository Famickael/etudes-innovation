/* Pages du portail hors accueil : textes publiés et modification sur place en mode administrateur.
   Tout élément portant data-texte="cle" est modifiable ; les textes sont enregistrés dans le même
   document que l'accueil (table portail_contenu, clé « portail », champ « textes »). */
(function () {
  "use strict";
  var C = window.EIContenu, A = window.EIAdmin, cfg = window.EI_PRESENCE || {};
  var CLE_CACHE = "ei-portail-contenu", CLE_MESSAGE = "ea-message";
  var racine = document.body.getAttribute("data-racine") || "./";
  if (!C) return;

  /* ---------- Textes publiés : dernière version connue tout de suite, puis la base fait foi ---------- */
  var publie = null, origine = C.lireTextes(document);
  try { publie = JSON.parse(localStorage.getItem(CLE_CACHE) || "null"); } catch (e) { publie = null; }
  if (publie && publie.data) C.appliquerTextes(document, publie.data.textes);
  var lecture = cfg.supabaseUrl && cfg.supabaseKey ? C.lirePublie(cfg).then(function (ligne) {
    publie = ligne;
    if (!ligne) return null;
    if (!edition) C.appliquerTextes(document, ligne.data.textes);
    try { localStorage.setItem(CLE_CACHE, JSON.stringify(ligne)); } catch (e) {}
    return ligne;
  }).catch(function () { return publie; }) : Promise.resolve(null);

  /* ---------- Mode administrateur ---------- */
  if (!A) return;
  var client = null, edition = false, modifie = false;

  function marquer() {
    if (!modifie) A.message("Modifications non enregistrées.");
    modifie = true;
  }
  function armer(e) {
    e.setAttribute("contenteditable", "plaintext-only");
    if (e.contentEditable !== "plaintext-only") e.setAttribute("contenteditable", "true");
    e.setAttribute("spellcheck", "true");
    e.setAttribute("data-vide", "Texte");
    e.classList.add("ea-editable");
    if (e.eaArme) return;
    e.eaArme = true;
    e.addEventListener("input", marquer);
    e.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); e.blur(); } });
    e.addEventListener("paste", function (ev) {
      ev.preventDefault();
      var t = ((ev.clipboardData || window.clipboardData).getData("text/plain") || "").replace(/\s+/g, " ");
      document.execCommand("insertText", false, t);
    });
  }
  function barreRepos() {
    A.viderActions();
    A.action("Modifier la page", entrer, { principal: true });
  }
  function entrer() {
    return lecture.then(function () {
      edition = true;
      document.body.classList.add("en-edition");
      [].forEach.call(document.querySelectorAll("[data-texte]"), armer);
      A.viderActions();
      A.action("Enregistrer et publier", publier, { principal: true });
      A.action("Annuler", annuler);
      A.message("Cliquez sur un texte pour le modifier, puis publiez.");
    });
  }
  function annuler() { modifie = false; location.reload(); }

  /* Le document publié contient aussi l'accueil : on part de la version publiée, ou, s'il n'y en a
     pas encore, du contenu d'origine de l'accueil, et on n'y change que les textes de cette page. */
  function base() {
    if (publie && publie.data) return Promise.resolve(publie.data);
    return fetch(racine + "index.html", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("accueil illisible");
      return r.text();
    }).then(function (source) {
      return C.extraire(new DOMParser().parseFromString(source, "text/html"));
    });
  }
  function publier() {
    var textes = C.lireTextes(document), vides = Object.keys(textes).filter(function (k) { return !textes[k].trim(); });
    /* Un texte vidé reprend sa rédaction d'origine : rien ne disparaît de la page par erreur. */
    vides.forEach(function (k) { textes[k] = origine[k] || ""; });
    A.message("Publication…");
    base().then(function (doc) {
      var page = Object.assign({}, doc);
      page.textes = Object.assign({}, doc.textes, textes);
      return client.from("portail_contenu").upsert({ cle: "portail", data: C.normaliser(page) });
    }).then(function (r) {
      if (r.error) throw r.error;
      return C.lirePublie(cfg);
    }).then(function (ligne) {
      try {
        if (ligne) localStorage.setItem(CLE_CACHE, JSON.stringify(ligne));
        sessionStorage.setItem(CLE_MESSAGE, "Publié. La page affiche cette version pour tout le monde.");
      } catch (e) {}
      modifie = false; location.reload();
    }).catch(function (e) {
      A.message("La publication a échoué (" + (e && e.message ? e.message : "erreur") + "). Vos modifications restent affichées.", true);
    });
  }
  window.addEventListener("beforeunload", function (e) { if (modifie) { e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("click", function (e) {
    if (edition && e.target.closest && e.target.closest("main a")) e.preventDefault();
  });

  A.surSession(function (session, c) {
    if (!session || client) return;
    client = c;
    barreRepos();
    var m = null;
    try { m = sessionStorage.getItem(CLE_MESSAGE); sessionStorage.removeItem(CLE_MESSAGE); } catch (e) {}
    A.message(m || "« Modifier la page » rend tous les textes de cette page modifiables.");
  });
})();
