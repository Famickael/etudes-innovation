/* Glossaire : jeu « Testez-vous ». Cinq mots tirés au sort dans tout le glossaire, cinq définitions à relier.
   La fenêtre et ses gestes viennent de la charte (charte-fiches.css, assets/fenetre.js). Rien n'est conservé. */
(function () {
  "use strict";
  var TERMES = window.GLOSSAIRE_TERMES || [];
  var NB = 5, LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var $ = function (id) { return document.getElementById(id); };
  var fen = $("jeu"), voile = $("voile"), bouton = $("tester");
  if (!fen || !bouton || TERMES.length < NB) return;
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var partie = null, minuteries = [];

  function simplifier(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function el(balise, classe, texte) { var e = document.createElement(balise); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; }
  function melanger(liste) {
    var a = liste.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function plus(fn, delai) { minuteries.push(setTimeout(fn, delai)); }
  function arreter() { minuteries.forEach(clearTimeout); minuteries = []; }

  /* La définition ne doit pas donner le mot : on le remplace par des points de suspension. */
  function masquer(t) {
    var def = t.x, simple = simplifier(def), mot = simplifier(t.t), sortie = "", i = 0, pos;
    if (simple.length !== def.length || mot.length < 3) return def;
    while ((pos = simple.indexOf(mot, i)) !== -1) { sortie += def.slice(i, pos) + "…"; i = pos + mot.length; }
    return sortie + def.slice(i);
  }
  /* Tirage : cinq termes au hasard, sans deux termes liés entre eux (définitions trop proches). */
  function tirer() {
    var choisis = [];
    melanger(TERMES).some(function (t) {
      var proche = choisis.some(function (c) { return (c.v || []).indexOf(t.t) !== -1 || (t.v || []).indexOf(c.t) !== -1; });
      if (!proche) choisis.push(t);
      return choisis.length === NB;
    });
    return choisis;
  }

  function score() {
    var p = partie, e = p.erreurs;
    $("jeu-score").textContent = p.trouves + " sur " + NB + (p.trouves > 1 ? " trouvés" : " trouvé") + " · " + e + (e > 1 ? " erreurs" : " erreur");
  }
  function dire(texte, bravo) { var m = $("jeu-message"); m.textContent = texte; m.classList.toggle("bravo", !!bravo); }

  function choisir(type, b) {
    var p = partie;
    if (!p || p.fige || b.disabled) return;
    var autre = type === "mot" ? "def" : "mot";
    if (p[type] === b) { b.setAttribute("aria-pressed", "false"); p[type] = null; return; }
    if (p[type]) p[type].setAttribute("aria-pressed", "false");
    p[type] = b; b.setAttribute("aria-pressed", "true");
    if (!p[autre]) { dire(type === "mot" ? "Choisissez maintenant sa définition." : "Choisissez maintenant le mot qui correspond."); return; }
    var mot = p.mot, def = p.def;
    p.mot = p.def = null;
    mot.setAttribute("aria-pressed", "false"); def.setAttribute("aria-pressed", "false");
    if (mot.dataset.id === def.dataset.id) {
      p.trouves++;
      mot.disabled = def.disabled = true;
      mot.classList.add("trouve"); def.classList.add("trouve");
      def.insertBefore(el("span", "jeu-def-mot", mot.dataset.nom), def.firstChild);
      score();
      if (p.trouves === NB) {
        dire(p.erreurs === 0 ? "Sans faute : cinq sur cinq du premier coup." : "Terminé : les cinq paires sont trouvées, avec " + p.erreurs + (p.erreurs > 1 ? " erreurs." : " erreur."), true);
        if (window.EIMesure) window.EIMesure.noter("jeu", "glossaire-fini");
        $("jeu-rejouer").focus();
        $("jeu-message").scrollIntoView({ block: "nearest" });
      } else dire("Exact : « " + mot.dataset.nom + " ».");
    } else {
      p.erreurs++; p.fige = true;
      mot.classList.add("faux"); def.classList.add("faux");
      dire("Ce n'est pas la bonne définition. Essayez encore.");
      score();
      plus(function () { mot.classList.remove("faux"); def.classList.remove("faux"); p.fige = false; }, 520);
    }
  }

  /* Les lettres se mélangent, puis chaque mot se pose lettre par lettre. */
  function brouiller(b, nom, depart, fin) {
    var visible = b.querySelector(".jeu-mot-texte");
    if (calme) { visible.textContent = nom; fin(); return; }
    b.classList.add("melange");
    var pas = 0, total = 14 + depart * 3, long = nom.length;
    var horloge = setInterval(function () {
      pas++;
      var poses = Math.max(0, Math.floor((pas - total + 8) / 8 * long)), texte = "", i, c;
      for (i = 0; i < long; i++) {
        c = nom.charAt(i);
        if (i < poses || /[^A-Za-zÀ-ÿ]/.test(c)) texte += c;
        else { c = LETTRES.charAt(Math.floor(Math.random() * 26)); texte += i === 0 ? c : c.toLowerCase(); }
      }
      visible.textContent = texte;
      if (pas >= total) { clearInterval(horloge); visible.textContent = nom; b.classList.remove("melange"); fin(); }
    }, 45);
    minuteries.push(horloge); /* clearTimeout arrête aussi un intervalle */
  }

  function nouvelle() {
    arreter();
    var termes = tirer(), mots = $("jeu-mots"), defs = $("jeu-defs"), prets = 0;
    partie = { trouves: 0, erreurs: 0, mot: null, def: null, fige: true };
    mots.textContent = ""; defs.textContent = "";
    dire(calme ? "" : "Les mots se mélangent…"); score();
    termes.forEach(function (t, i) {
      var li = el("li"), b = el("button", "jeu-mot");
      b.type = "button"; b.dataset.id = t.id; b.dataset.nom = t.t; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", t.t);
      var texte = el("span", "jeu-mot-texte", t.t); texte.setAttribute("aria-hidden", "true");
      b.appendChild(texte);
      b.addEventListener("click", function () { choisir("mot", b); });
      li.appendChild(b); mots.appendChild(li);
      brouiller(b, t.t, i, function () {
        if (++prets < NB) return;
        partie.fige = false; dire("");
        Array.prototype.forEach.call(defs.querySelectorAll(".jeu-def"), function (d, k) { plus(function () { d.classList.remove("attente"); }, calme ? 0 : k * 90); });
      });
    });
    melanger(termes).forEach(function (t) {
      var li = el("li"), b = el("button", "jeu-def attente");
      b.type = "button"; b.dataset.id = t.id; b.setAttribute("aria-pressed", "false");
      b.appendChild(el("span", null, masquer(t)));
      b.addEventListener("click", function () { choisir("def", b); });
      li.appendChild(b); defs.appendChild(li);
    });
    fen.querySelector(".fenetre-corps").scrollTop = 0;
  }

  function ouvrir() {
    voile.hidden = false; fen.hidden = false;
    if (window.Fenetre) window.Fenetre.ouvrir(fen, bouton, voile);
    if (window.EIMesure) window.EIMesure.noter("jeu", "glossaire");
    nouvelle();
    $("jeu-fermer").focus();
  }
  function fermer() {
    arreter(); partie = null;
    voile.hidden = true;
    var fin = function () { fen.hidden = true; };
    if (window.Fenetre) window.Fenetre.fermer(fen, fin); else fin();
    bouton.focus();
  }

  bouton.addEventListener("click", ouvrir);
  $("jeu-fermer").addEventListener("click", fermer);
  voile.addEventListener("click", fermer);
  $("jeu-rejouer").addEventListener("click", function () { nouvelle(); var premier = $("jeu-mots").querySelector("button"); if (premier) premier.focus(); });
  document.addEventListener("keydown", function (e) {
    if (fen.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); fermer(); return; }
    if (e.key !== "Tab") return;
    /* Le focus reste dans la fenêtre. */
    var f = Array.prototype.filter.call(fen.querySelectorAll("button"), function (b) { return !b.disabled && b.offsetParent !== null; });
    if (!f.length) return;
    var premier = f[0], dernier = f[f.length - 1];
    if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  });
})();
