/* Portail : compteurs du bandeau (outils, utilisateurs connectés). */
(function () {
  "use strict";
  var NOMS = { portail: "Portail", sismo: "Sismo", "ei-studio": "EI Studio", eureka: "Eurêka", certinno: "CertInno", horizon: "Horizon" };
  NOMS.promptpedia = "Promptpédia";

  var nbOutils = document.querySelectorAll(".outils > .outil:not(.outil-en-cours)").length;
  document.getElementById("nb-outils").textContent = nbOutils;

  var valeur = document.getElementById("nb-utilisateurs");
  var detail = document.getElementById("detail-utilisateurs");
  var pastille = document.getElementById("pastille-utilisateurs");

  function afficher(r) {
    valeur.textContent = r.total;
    pastille.classList.add("en-ligne");
    var lignes = Object.keys(r.parOutil).sort().map(function (o) {
      return (NOMS[o] || o) + " : " + r.parOutil[o];
    });
    detail.textContent = "Personnes connectées en ce moment, sur le portail et sur l'ensemble des outils. " + lignes.join(" · ");
  }

  if (window.EIPresence) {
    window.EIPresence.rejoindre("portail", afficher).catch(function () {
      valeur.textContent = "–";
    });
  }
})();
