/* Chargé avant l'affichage : signale que JavaScript est actif et que le portail a déjà été ouvert
   dans cet onglet (l'animation de chargement ne joue qu'à la première arrivée). */
(function () {
  "use strict";
  var h = document.documentElement;
  h.classList.add("js");
  try {
    if (sessionStorage.getItem("ei-portail-vu")) h.classList.add("deja-vu");
    else sessionStorage.setItem("ei-portail-vu", "1");
  } catch (e) { /* stockage indisponible : l'animation joue à chaque fois */ }
})();
