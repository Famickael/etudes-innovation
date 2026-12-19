/* Portail Innovation : dessin animé du haut de la page Découverte.
   Les formes d'un dessin se déforment pour devenir celles du suivant (identifier, concevoir, valider, développer, déployer).
   Données : data/scenes-innovation.json, produit par outils/scenes.js. Sans animation si le visiteur les a réduites. */
(function () {
  "use strict";
  var zone = document.getElementById("scenes-dessin"), legende = document.getElementById("scenes-legende");
  if (!zone || !window.fetch) return;
  var NS = "http://www.w3.org/2000/svg", TENUE = 2600, DUREE = 1200, DECALAGE = .4;
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scenes, K, traces = [], courant = 0, visible = true, minuterie = null, enCours = false;

  function centre(pts) { var x = 0, y = 0, n = pts.length / 2; for (var i = 0; i < pts.length; i += 2) { x += pts[i]; y += pts[i + 1]; } return [x / n, y / n]; }
  function point(c) { var r = []; for (var i = 0; i < K; i++) r.push(c[0], c[1]); return r; }
  function teinte(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function chemin(subs) {
    var d = "";
    subs.forEach(function (p) { d += "M" + p[0].toFixed(1) + " " + p[1].toFixed(1); for (var i = 2; i < p.length; i += 2) d += "L" + p[i].toFixed(1) + " " + p[i + 1].toFixed(1); d += "Z"; });
    return d;
  }
  /* Associe chaque forme d'arrivée à une forme de départ : même couleur d'abord, puis la plus proche. */
  function associer(A, B) {
    var pris = {}, paires = [];
    B.forEach(function (b) {
      var cb = centre(b.s[0]), choix = -1, score = Infinity;
      A.forEach(function (a, i) {
        if (pris[i]) return;
        var ca = centre(a.s[0]), d = Math.hypot(ca[0] - cb[0], ca[1] - cb[1]) + (a.c === b.c ? 0 : 400);
        if (d < score) { score = d; choix = i; }
      });
      if (choix >= 0 && score < 700) { pris[choix] = true; paires.push({ a: A[choix], b: b }); } else paires.push({ a: null, b: b });
    });
    A.forEach(function (a, i) { if (!pris[i]) paires.push({ a: a, b: null }); });
    return paires.map(function (p) {
      var a = p.a, b = p.b, sa = a ? a.s : [], sb = b ? b.s : [], n = Math.max(sa.length, sb.length), de = [], vers = [];
      var repliA = centre((b || a).s[0]), repliB = centre((a || b).s[0]);
      for (var i = 0; i < n; i++) {
        de.push(sa[i] || point(sa[0] && sb[i] ? centre(sb[i]) : repliA));
        vers.push(sb[i] || point(sb[0] && sa[i] ? centre(sa[i]) : repliB));
      }
      return { de: de, vers: vers, ca: teinte((a || b).c), cb: teinte((b || a).c) };
    });
  }
  function poser(n) {
    while (traces.length < n) { var t = document.createElementNS(NS, "path"); t.setAttribute("fill-rule", "evenodd"); svg.appendChild(t); traces.push(t); }
    traces.forEach(function (t, i) { t.style.display = i < n ? "" : "none"; });
  }
  function dessiner(sc) {
    poser(sc.formes.length);
    sc.formes.forEach(function (f, i) { traces[i].setAttribute("d", chemin(f.s)); traces[i].setAttribute("fill", f.c); });
  }
  function doux(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function ecrire(sc) {
    if (!legende) return;
    var mot = legende.querySelector("strong"), suite = legende.querySelector("span");
    if (calme) { mot.textContent = sc.mot; suite.textContent = sc.suite; return; }
    legende.classList.add("sort");
    setTimeout(function () {
      mot.textContent = sc.mot; suite.textContent = sc.suite;
      legende.classList.remove("sort"); legende.classList.add("avant");
      void legende.offsetWidth; legende.classList.remove("avant");
    }, 280);
  }
  function suivant() {
    minuterie = null;
    if (!visible || document.hidden) return;
    var A = scenes[courant], B = scenes[(courant + 1) % scenes.length];
    courant = (courant + 1) % scenes.length;
    if (calme) { dessiner(B); ecrire(B); minuterie = setTimeout(suivant, TENUE + DUREE); return; }
    var paires = associer(A.formes, B.formes), debut = null, n = paires.length;
    poser(n); enCours = true;
    setTimeout(function () { ecrire(B); }, DUREE * .3);
    function pas(h) {
      if (debut === null) debut = h;
      var t = Math.min(1, (h - debut) / DUREE);
      paires.forEach(function (p, i) {
        var d0 = n > 1 ? i / (n - 1) * DECALAGE : 0, u = doux(Math.max(0, Math.min(1, (t - d0) / (1 - DECALAGE))));
        var subs = p.de.map(function (a, s) { var b = p.vers[s], r = new Array(a.length); for (var k = 0; k < a.length; k++) r[k] = a[k] + (b[k] - a[k]) * u; return r; });
        traces[i].setAttribute("d", chemin(subs));
        traces[i].setAttribute("fill", "rgb(" + Math.round(p.ca[0] + (p.cb[0] - p.ca[0]) * u) + "," + Math.round(p.ca[1] + (p.cb[1] - p.ca[1]) * u) + "," + Math.round(p.ca[2] + (p.cb[2] - p.ca[2]) * u) + ")");
      });
      if (t < 1) requestAnimationFrame(pas);
      else { dessiner(B); enCours = false; minuterie = setTimeout(suivant, TENUE); }
    }
    requestAnimationFrame(pas);
  }
  function relancer() { if (!enCours && minuterie === null && visible && !document.hidden) minuterie = setTimeout(suivant, TENUE); }

  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "60 30 520 330"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  var racine = document.querySelector('script[src*="scenes.js"]'), R = racine ? racine.getAttribute("src").split("assets/")[0] : "../";
  fetch(R + "data/scenes-innovation.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("scenes " + r.status); return r.json(); }).then(function (d) {
    scenes = d.scenes; K = d.points;
    dessiner(scenes[0]);
    while (zone.firstChild) zone.removeChild(zone.firstChild);
    zone.appendChild(svg);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; relancer(); }).observe(zone);
    document.addEventListener("visibilitychange", relancer);
    relancer();
  }).catch(function () { /* l'image fixe reste en place */ });
})();
