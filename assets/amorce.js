/* Chargé avant l'affichage : signale que JavaScript est actif et décide si l'animation de chargement
   joue. Elle joue à chaque arrivée sur l'accueil (lien extérieur, adresse saisie, rechargement) et à
   la première page ouverte dans l'onglet ; elle ne rejoue pas en revenant à l'accueil depuis une autre
   page du portail. */
(function () {
  "use strict";
  var h = document.documentElement, vu = false, interne = false, accueil = false;
  h.classList.add("js");
  try { vu = !!sessionStorage.getItem("ei-portail-vu"); sessionStorage.setItem("ei-portail-vu", "1"); } catch (e) { /* stockage indisponible */ }
  try {
    var script = document.currentScript, racine = new URL("../", script.src).href;
    accueil = location.href.split(/[?#]/)[0].replace(/index\.html$/, "") === racine;
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    /* « interne » : on vient de quitter une page du portail il y a quelques secondes (les pages
       n'envoient pas d'adresse d'origine, d'où ce repère gardé dans l'onglet). */
    var depart = Number(sessionStorage.getItem("ei-portail-depart") || 0);
    interne = Date.now() - depart < 5000 && !(nav && nav.type === "reload");
    window.addEventListener("pagehide", function () { try { sessionStorage.setItem("ei-portail-depart", String(Date.now())); } catch (e) {} });
  } catch (e) { /* navigateur ancien : on s'en tient à l'onglet */ }
  if (accueil ? interne : vu) h.classList.add("deja-vu");
  /* Arrivée depuis une autre page du portail : fondu d'entrée et éléments grisés le temps du chargement. */
  var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (interne && !reduit) h.classList.add("arrive", "squelette");
})();
