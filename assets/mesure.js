/* Mesure d'usage anonyme, commune au portail et à ses modules.
   Aucun cookie, aucun identifiant : la page ajoute 1 à un compteur du jour (table mesure_jour).
   Une « visite » est un onglet ouvert : le repère est gardé dans sessionStorage et disparaît à sa fermeture.
   Rien n'est compté pour un administrateur connecté, ni si le navigateur demande à ne pas être suivi.
   Usage dans une page : EIMesure.noter("type", "identifiant") pour compter l'ouverture d'un élément. */
(function () {
  "use strict";
  var cfg = window.EI_PRESENCE || {}, CLE = "ei-mesure";
  var actif = !!(cfg.supabaseUrl && cfg.supabaseKey);
  try {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") actif = false;
    if (localStorage.getItem("ei-portail-admin")) actif = false;
    if (/[?&]apercu=1/.test(location.search)) actif = false;
  } catch (e) { /* stockage indisponible : on compte quand même, sans repère de visite */ }

  function propre(t, max) {
    return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9_.-]+/g, "-").replace(/^[^a-z0-9]+|-+$/g, "").slice(0, max);
  }
  function envoyer(page, cle, visite, premiere) {
    if (!actif || !page) return;
    try {
      fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/rpc/mesure_noter", {
        method: "POST", keepalive: true,
        headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" },
        body: JSON.stringify({ p_page: page, p_cle: cle || "", p_visite: !!visite, p_premiere: !!premiere })
      }).catch(function () {});
    } catch (e) {}
  }

  /* Page vue */
  var corps = document.body, dossiers = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean);
  var page = propre(corps.getAttribute("data-page") || dossiers[dossiers.length - 1] || "accueil", 40).replace(/\./g, "-");
  var etat = null;
  try { etat = JSON.parse(sessionStorage.getItem(CLE) || "null"); } catch (e) { etat = null; }
  var visite = !etat; if (!etat) etat = { pages: {} };
  var premiere = !etat.pages[page]; etat.pages[page] = 1;
  try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {}
  envoyer(page, "", visite, premiere);

  function noter(type, cle) { envoyer(propre(type, 40).replace(/\./g, "-"), propre(cle, 80) || "x"); }
  window.EIMesure = { noter: noter, page: page };

  /* Éléments ouverts : un attribut data-mesure="type:identifiant", un module, un appel à idées, une découverte. */
  document.addEventListener("click", function (e) {
    var c = e.target.closest ? e.target.closest("[data-mesure], a[href]") : null;
    if (!c) return;
    var m = c.getAttribute("data-mesure"), href = c.getAttribute("href") || "", x;
    if (m && m.indexOf(":") > 0) noter(m.slice(0, m.indexOf(":")), m.slice(m.indexOf(":") + 1));
    if ((x = /eureka\/#([a-z0-9-]+)$/.exec(href))) noter("appel", x[1]);
    else if ((x = /decouverte\/#([a-z0-9-]+)$/.exec(href))) noter("decouverte", x[1]);
    else if (c.getAttribute("data-outil")) noter("module", c.getAttribute("data-outil"));
  }, true);
  var recherche = document.getElementById("recherche"), cherche = false;
  if (recherche) recherche.addEventListener("input", function () {
    if (!cherche && recherche.value.trim().length >= 3) { cherche = true; noter("action", "recherche"); }
  });
})();
