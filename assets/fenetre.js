/* Portail Innovation OPCO EP : gestes communs des fenêtres.
   Règle du design system : une fenêtre sort de l'élément cliqué, qui reste cerné de jaune tant qu'elle est ouverte,
   et elle y retourne à la fermeture. Aucun module ne réécrit ces gestes : il appelle Fenetre.ouvrir et Fenetre.fermer.
     Fenetre.ouvrir(fenetre, origine, voile)  après avoir affiché la fenêtre (hidden = false ou showModal)
     Fenetre.fermer(fenetre, fin)             fin() masque la fenêtre ; elle est appelée à la fin du retour
     Fenetre.liberer()                        retire le liseré (fermeture par Échap d'un élément dialog) */
window.Fenetre = (function () {
  "use strict";
  var source = null, jeton = 0;
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function liberer() { if (source) source.classList.remove("cible"); source = null; }
  function marquer(el) {
    liberer();
    if (!el || !el.closest || el === document.body) return;
    var carreau = el.matches(".bouton, .bouton *") ? null : el.closest(".carte, [data-cible]");
    source = carreau || el;
    if (carreau) carreau.classList.add("cible"); /* le liseré ne va que sur un carreau, jamais sur un bouton */
  }
  function ecart(fen) {
    var dx = 0, dy = 0, ech = .4, r = source && source.getBoundingClientRect();
    if (window.innerWidth <= 640) { dy = window.innerHeight * .4; ech = 1; }
    else if (r && r.width) { dx = r.left + r.width / 2 - window.innerWidth / 2; dy = r.top + r.height / 2 - window.innerHeight / 2; }
    fen.style.setProperty("--dx", Math.round(dx) + "px");
    fen.style.setProperty("--dy", Math.round(dy) + "px");
    fen.style.setProperty("--ech", String(ech));
  }
  function jouer(el, classe) { el.classList.remove("entre", "sort"); void el.offsetWidth; el.classList.add(classe); }
  function ouvrir(fen, origine, voile) {
    jeton++;
    marquer(origine);
    if (calme && calme.matches) return;
    ecart(fen); jouer(fen, "entre");
    if (voile) jouer(voile, "entre");
  }
  function fermer(fen, fin) {
    var j = ++jeton;
    if ((calme && calme.matches) || !fen.offsetWidth) { liberer(); fin(); return; }
    ecart(fen); jouer(fen, "sort");
    setTimeout(function () {
      fen.classList.remove("sort");
      if (j !== jeton) return;
      liberer(); fin();
    }, 190);
  }
  return { ouvrir: ouvrir, fermer: fermer, liberer: liberer };
})();
