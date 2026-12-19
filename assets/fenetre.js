/* Portail Innovation OPCO EP : gestes communs des fenêtres.
   Règle du design system : une fenêtre sort de l'élément cliqué, qui reste cerné de jaune tant qu'elle est ouverte,
   et elle y retourne à la fermeture. Aucun module ne réécrit ces gestes : il appelle Fenetre.ouvrir et Fenetre.fermer.
     Fenetre.ouvrir(fenetre, origine, voile)  après avoir affiché la fenêtre (hidden = false ou showModal)
     Fenetre.fermer(fenetre, fin)             fin() masque la fenêtre ; elle est appelée à la fin du retour
     Fenetre.liberer()                        retire le liseré (fermeture par Échap d'un élément dialog) */
window.Fenetre = (function () {
  "use strict";
  var source = null, jeton = 0, clic = null, depart = null;
  /* Dernier endroit cliqué ou touché : la fenêtre en part, même si le navigateur ne donne pas le focus à l'élément cliqué. */
  document.addEventListener("pointerdown", function (e) { clic = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function liberer() { if (source) source.classList.remove("cible"); source = null; }
  function marquer(el) {
    liberer();
    if (!el || !el.closest || el === document.body) return;
    var carreau = el.matches(".bouton, .bouton *") ? null : el.closest(".carte, [data-cible]");
    source = carreau || el;
    if (carreau) carreau.classList.add("cible"); /* le liseré ne va que sur un carreau, jamais sur un bouton */
  }
  /* Point de départ : l'endroit cliqué (gardé en proportion du carreau, pour y revenir même si la page a bougé),
     sinon le centre de l'élément d'origine (ouverture au clavier). */
  function noter() {
    var r = source && source.getBoundingClientRect();
    depart = null;
    if (clic && Date.now() - clic.t < 1500) {
      if (r && r.width && clic.x >= r.left && clic.x <= r.right && clic.y >= r.top && clic.y <= r.bottom) depart = { px: (clic.x - r.left) / r.width, py: (clic.y - r.top) / r.height };
      else depart = { x: clic.x, y: clic.y };
    }
    clic = null;
  }
  function point() {
    var r = source && source.getBoundingClientRect();
    if (depart && depart.px !== undefined && r && r.width) return { x: r.left + depart.px * r.width, y: r.top + depart.py * r.height };
    if (depart && depart.x !== undefined) return depart;
    if (r && r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    return null;
  }
  function ecart(fen) {
    var dx = 0, dy = 0, ech = .4, p = point(), f = fen.getBoundingClientRect();
    if (p && f.width) { dx = p.x - (f.left + f.width / 2); dy = p.y - (f.top + f.height / 2); ech = .2; }
    /* L'agrandissement se fait autour du centre visible de la fenêtre, même quand elle est centrée par un décalage de -50 %. */
    var m = /matrix\(([^)]+)\)/.exec(getComputedStyle(fen).transform || ""), t = m ? m[1].split(",").map(parseFloat) : null;
    var l = fen.offsetWidth || 1, h = fen.offsetHeight || 1; /* en pourcentage : reste juste si le contenu arrive pendant le mouvement */
    fen.style.transformOrigin = (50 + (t ? t[4] : 0) / l * 100).toFixed(2) + "% " + (50 + (t ? t[5] : 0) / h * 100).toFixed(2) + "%";
    fen.style.setProperty("--dx", Math.round(dx) + "px");
    fen.style.setProperty("--dy", Math.round(dy) + "px");
    fen.style.setProperty("--ech", String(ech));
  }
  function jouer(el, classe) { el.classList.remove("entre", "sort"); void el.offsetWidth; el.classList.add(classe); }
  function ouvrir(fen, origine, voile) {
    jeton++;
    marquer(origine); noter();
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
