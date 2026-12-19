/* Promptpédia : affichage du recueil, recherche, copie et proposition d'un prompt.
   Les propositions vont dans la table promptpedia_prompts de la base partagée (statut « en_attente »),
   et n'apparaissent ici qu'une fois validées par un membre de l'équipe, connecté en mode admin sur cette page. */
(function () {
  "use strict";
  var THEMES = window.PROMPTPEDIA_THEMATIQUES || [];
  var PUBLICS = window.PROMPTPEDIA_PUBLICS || [];
  var cfg = window.EI_PRESENCE || {};
  var API = cfg.supabaseUrl ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/promptpedia_prompts" : "";
  var $ = function (id) { return document.getElementById(id); };

  var prompts = (window.PROMPTPEDIA_DEPART || []).map(function (p, i) {
    return Object.assign({ id: "depart-" + i, origine: "depart" }, p);
  });
  var filtre = { theme: "", cible: "", texte: "" };
  var courant = null;

  function creer(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function picto(chemins) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    chemins.forEach(function (c) {
      var el = document.createElementNS(ns, c[0]);
      Object.keys(c[1]).forEach(function (k) { el.setAttribute(k, c[1][k]); });
      svg.appendChild(el);
    });
    return svg;
  }
  var PICTO_COPIER = [["rect", { x: 8, y: 8, width: 12, height: 12, rx: 2 }], ["path", { d: "M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" }]];
  function normaliser(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function theme(id) { return THEMES.find(function (t) { return t.id === id; }) || { id: id, libelle: "Autres", description: "" }; }
  function cible(id) { return PUBLICS.find(function (t) { return t.id === id; }) || { id: id, libelle: id }; }
  function pluriel(n, mot) { return n + " " + mot + (n > 1 ? "s" : ""); }

  /* ----- Copie ----- */
  var minuterie;
  function annoncer(texte) {
    var t = $("toast");
    t.textContent = texte; t.classList.add("visible");
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { t.classList.remove("visible"); }, 2600);
  }
  function copier(p) {
    var fini = function () { annoncer("Prompt copié. Pensez à remplacer les mots entre crochets."); };
    var secours = function () {
      var z = creer("textarea"); z.value = p.prompt; z.setAttribute("readonly", "");
      z.style.position = "fixed"; z.style.opacity = "0";
      var hote = document.querySelector("dialog[open]") || document.body;
      hote.appendChild(z); z.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      z.remove();
      if (ok) fini(); else annoncer("La copie automatique est bloquée : ouvrez le prompt et sélectionnez le texte.");
    };
    if (window.EIMesure) window.EIMesure.noter("copie", p.titre);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p.prompt).then(fini, secours);
    else secours();
  }

  /* ----- Filtres ----- */
  function visibles(sansTheme) {
    var q = normaliser(filtre.texte).split(/\s+/).filter(Boolean);
    return prompts.filter(function (p) {
      if (!sansTheme && filtre.theme && p.thematique !== filtre.theme) return false;
      if (filtre.cible && p.public_cible !== filtre.cible) return false;
      if (!q.length) return true;
      var foin = normaliser([p.titre, p.contexte, p.prompt, theme(p.thematique).libelle].join(" "));
      return q.every(function (m) { return foin.indexOf(m) !== -1; });
    });
  }
  function puce(libelle, nb, actif, description, auClic) {
    var b = creer("button", "puce"); b.type = "button";
    b.setAttribute("aria-pressed", actif ? "true" : "false");
    b.appendChild(creer("span", null, libelle));
    if (nb != null) b.appendChild(creer("span", "nb", String(nb)));
    if (description) {
      var bulle = creer("span", "bulle"); bulle.setAttribute("role", "tooltip");
      bulle.appendChild(creer("strong", null, libelle));
      bulle.appendChild(document.createTextNode(description));
      b.appendChild(bulle);
    }
    b.addEventListener("click", auClic);
    return b;
  }
  function dessinerFiltres() {
    var base = visibles(true);
    var zone = $("puces-themes"); zone.textContent = "";
    zone.appendChild(puce("Toutes", base.length, !filtre.theme, "", function () { filtre.theme = ""; dessiner(); }));
    themesPresents().forEach(function (t) {
      var n = base.filter(function (p) { return p.thematique === t.id; }).length;
      zone.appendChild(puce(t.libelle, n, filtre.theme === t.id, t.description, function () {
        filtre.theme = filtre.theme === t.id ? "" : t.id; dessiner();
      }));
    });
    var zp = $("puces-publics"); zp.textContent = "";
    zp.appendChild(puce("Tous", null, !filtre.cible, "", function () { filtre.cible = ""; dessiner(); }));
    PUBLICS.forEach(function (c) {
      zp.appendChild(puce(c.libelle, null, filtre.cible === c.id, c.description, function () {
        filtre.cible = filtre.cible === c.id ? "" : c.id; dessiner();
      }));
    });
  }
  /* Une bulle ne doit pas sortir de l'écran : on l'aligne à droite pour les puces en bout de ligne. */
  function calerBulles() {
    var largeur = document.documentElement.clientWidth;
    document.querySelectorAll(".puce").forEach(function (p) {
      p.classList.toggle("bulle-a-droite", p.getBoundingClientRect().left + 280 > largeur);
    });
  }
  window.addEventListener("resize", calerBulles);
  function themesPresents() {
    var connus = THEMES.slice();
    prompts.forEach(function (p) {
      if (!connus.some(function (t) { return t.id === p.thematique; })) connus.push(theme(p.thematique));
    });
    return connus.filter(function (t, i, a) { return a.findIndex(function (x) { return x.id === t.id; }) === i; });
  }

  /* ----- Liste ----- */
  function carte(p) {
    var li = creer("li", "carte");
    var ouvrir = creer("button", "carte-ouvrir"); ouvrir.type = "button";
    var et = creer("span", "etiquettes");
    et.appendChild(creer("span", "etiquette", cible(p.public_cible).libelle));
    if (p.copilot) {
      var ec = creer("span", "etiquette etiquette-copilot", "Copilot");
      ec.title = "Prompt pensé pour Copilot : joignez vos documents avec « / » ou collez-les.";
      et.appendChild(ec);
    }
    if (p.origine === "contribution") et.appendChild(creer("span", "etiquette etiquette-contribution", "Contribution"));
    ouvrir.appendChild(et);
    ouvrir.appendChild(creer("span", "carte-titre", p.titre));
    if (p.contexte) ouvrir.appendChild(creer("span", "carte-contexte", p.contexte));
    ouvrir.addEventListener("click", function () { ouvrirPrompt(p, ouvrir); });
    var c = creer("button", "carte-copier"); c.type = "button";
    c.appendChild(picto(PICTO_COPIER)); c.appendChild(creer("span", null, "Copier"));
    c.setAttribute("aria-label", "Copier le prompt : " + p.titre);
    c.addEventListener("click", function () { copier(p); });
    li.appendChild(ouvrir); li.appendChild(c);
    return li;
  }
  function dessiner() {
    dessinerFiltres();
    var liste = $("liste"); liste.textContent = "";
    var vus = visibles(false);
    themesPresents().forEach(function (t) {
      var lot = vus.filter(function (p) { return p.thematique === t.id; });
      if (!lot.length) return;
      var s = creer("section", "groupe");
      var tete = creer("div", "groupe-tete");
      tete.appendChild(creer("h2", null, t.libelle));
      if (t.description) tete.appendChild(creer("p", "groupe-desc", t.description));
      var ul = creer("ul", "grille");
      lot.forEach(function (p) { ul.appendChild(carte(p)); });
      s.appendChild(tete); s.appendChild(ul); liste.appendChild(s);
    });
    if (!vus.length) {
      var v = creer("div", "vide");
      v.appendChild(creer("strong", null, "Aucun prompt ne correspond à votre recherche"));
      v.appendChild(document.createTextNode("Essayez un autre mot, retirez un filtre, ou proposez le prompt qui manque."));
      liste.appendChild(v);
    }
    var filtreActif = filtre.theme || filtre.cible || filtre.texte;
    $("etat").textContent = filtreActif ? pluriel(vus.length, "prompt") + " sur " + prompts.length : "";
    $("nb-prompts").textContent = prompts.length;
    $("nb-themes").textContent = themesPresents().length;
    calerBulles();
  }

  /* ----- Lecture d'un prompt ----- */
  function ouvrirPrompt(p, origine) {
    courant = p;
    if (window.EIMesure) window.EIMesure.noter("prompt", p.titre);
    $("fp-theme").textContent = theme(p.thematique).libelle + " · " + cible(p.public_cible).libelle;
    $("fp-titre").textContent = p.titre;
    $("fp-contexte").textContent = p.contexte || "";
    $("fp-contexte").hidden = !p.contexte;
    var zone = $("fp-texte"); zone.textContent = "";
    p.prompt.split(/(\[[^\[\]\n]{1,200}\])/).forEach(function (bout) {
      if (!bout) return;
      if (/^\[[^\[\]\n]+\]$/.test(bout)) zone.appendChild(creer("mark", null, bout));
      else zone.appendChild(document.createTextNode(bout));
    });
    $("fp-meta").textContent = p.origine === "contribution"
      ? "Contribution" + (p.auteur ? " de " + p.auteur : "") + ", validée par l'équipe Études & Innovation."
      : "Recueil de départ, rédigé par l'équipe Études & Innovation." + (p.copilot ? " Pensé pour Copilot : joignez vos documents avec « / » ou collez-les à la place des crochets." : "");
    $("fenetre-prompt").showModal();
    Fenetre.ouvrir($("fenetre-prompt"), origine);
  }
  $("fp-copier").addEventListener("click", function () { if (courant) copier(courant); });

  /* ----- Fenêtres : fermeture ----- */
  document.querySelectorAll("dialog").forEach(function (d) {
    function quitter() { Fenetre.fermer(d, function () { d.close(); }); }
    d.querySelectorAll("[data-fermer]").forEach(function (b) { b.addEventListener("click", quitter); });
    d.addEventListener("click", function (e) { if (e.target === d) quitter(); });
    d.addEventListener("close", function () { Fenetre.liberer(); });
  });

  /* ----- Proposition ----- */
  var form = $("formulaire");
  function remplirListe(select, options) {
    options.forEach(function (o) { var op = creer("option", null, o.libelle); op.value = o.id; select.appendChild(op); });
  }
  remplirListe($("f-thematique"), THEMES);
  remplirListe($("f-public"), PUBLICS);
  function montrerFormulaire() {
    form.hidden = false; $("confirmation").hidden = true; $("f-message").textContent = "";
  }
  $("ouvrir-proposer").addEventListener("click", function () {
    montrerFormulaire();
    if (filtre.theme) $("f-thematique").value = filtre.theme;
    $("fenetre-proposer").showModal();
    Fenetre.ouvrir($("fenetre-proposer"), $("ouvrir-proposer"));
    $("f-titre").focus();
  });
  $("autre-proposition").addEventListener("click", function () { montrerFormulaire(); $("f-titre").focus(); });
  $("f-prompt").addEventListener("input", function () {
    $("f-compteur").textContent = this.value.length + " / 6000 caractères";
  });
  form.addEventListener("input", function (e) { if (e.target.removeAttribute) e.target.removeAttribute("aria-invalid"); });

  function erreur(champ, texte) {
    champ.setAttribute("aria-invalid", "true");
    $("f-message").textContent = texte;
    champ.focus();
    return false;
  }
  function valider(d) {
    if (d.titre.length < 3) return erreur($("f-titre"), "Indiquez un titre d'au moins trois caractères.");
    if (d.prompt.length < 20) return erreur($("f-prompt"), "Le prompt est trop court : collez le texte complet, vingt caractères au minimum.");
    if (d.prompt.length > 6000) return erreur($("f-prompt"), "Le prompt dépasse 6000 caractères : raccourcissez-le.");
    return true;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    $("f-message").textContent = "";
    var d = {
      titre: $("f-titre").value.trim(),
      thematique: $("f-thematique").value,
      public_cible: $("f-public").value,
      contexte: $("f-contexte").value.trim() || null,
      prompt: $("f-prompt").value.trim(),
      auteur: $("f-auteur").value.trim() || null
    };
    if (!valider(d)) return;
    var bouton = $("f-envoyer");
    var fin = function () { bouton.disabled = false; bouton.firstElementChild.textContent = "Envoyer pour validation"; };
    var reussi = function () {
      fin(); form.reset(); $("f-compteur").textContent = "0 / 6000 caractères";
      form.hidden = true; $("confirmation").hidden = false; $("confirmation-titre").focus();
    };
    if ($("f-site").value) return reussi(); /* champ piège rempli : envoi ignoré */
    if (!API) { $("f-message").textContent = "Le service d'enregistrement n'est pas raccordé. Votre proposition n'a pas été envoyée."; return; }
    bouton.disabled = true; bouton.firstElementChild.textContent = "Envoi en cours…";
    fetch(API, {
      method: "POST",
      headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(d)
    }).then(function (r) {
      if (r.ok) return reussi();
      return r.json().catch(function () { return {}; }).then(function (j) {
        fin();
        $("f-message").textContent = j && j.code === "P0001" && j.message
          ? j.message
          : "L'envoi n'a pas abouti. Votre texte est conservé dans le formulaire : réessayez dans un instant.";
      });
    }).catch(function () {
      fin();
      $("f-message").textContent = "Connexion impossible. Votre texte est conservé dans le formulaire : vérifiez votre réseau puis réessayez.";
    });
  });

  /* ----- Recherche ----- */
  $("champ-recherche").addEventListener("input", function () { filtre.texte = this.value; dessiner(); });

  /* ----- Contributions validées ----- */
  dessiner();
  function chargerContributions() {
    if (!API) return;
    fetch(API + "?select=id,titre,thematique,prompt,contexte,public_cible,auteur&statut=eq.valide&order=cree_le.asc", {
      headers: { apikey: cfg.supabaseKey }, cache: "no-store"
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (lignes) {
      prompts = prompts.filter(function (p) { return p.origine !== "contribution"; });
      lignes.forEach(function (l) { prompts.push(Object.assign({ origine: "contribution" }, l)); });
      $("detail-prompts").textContent = lignes.length
        ? "Le recueil de départ, plus " + pluriel(lignes.length, "contribution") + " validée" + (lignes.length > 1 ? "s" : "") + " par l'équipe."
        : "Le nombre de prompts consultables : le recueil de départ et les propositions validées par l'équipe.";
      dessiner();
    }).catch(function () {
      $("detail-prompts").textContent = "Seul le recueil de départ est affiché : les contributions validées n'ont pas pu être chargées.";
    });
  }
  chargerContributions();
  /* Le mode admin (admin.js) recharge la liste après une validation. */
  window.PromptpediaApp = { recharger: chargerContributions };

  /* ----- Présence ----- */
  if (window.EIPresence) {
    window.EIPresence.rejoindre("promptpedia", function (r) { $("nb-util").textContent = r.total; }, { cheminVendor: "../assets/vendor/" })
      .catch(function () {});
  }
})();
