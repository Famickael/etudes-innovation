/* Promptpédia : éléments réservés à l'admin connecté (mode admin commun, ../assets/admin.js).
   La page reste celle de tout le monde ; un panneau s'ajoute au-dessus du recueil pour valider,
   corriger, refuser ou supprimer les propositions de la table promptpedia_prompts. */
(function () {
  "use strict";
  var A = window.EIAdmin;
  if (!A) return;
  var h = A.h, client = null, lignes = null, filtre = "en_attente", panneau = null, corps = null, zoneFiltres = null;
  var STATUTS = [["en_attente", "À valider"], ["valide", "Publiées"], ["refuse", "Refusées"]];

  function paires(liste, secours) {
    var l = (Array.isArray(liste) ? liste : []).filter(function (t) { return t && typeof t.id === "string"; })
      .map(function (t) { return [t.id, String(t.libelle || t.id)]; });
    return l.length ? l : secours;
  }
  function quand(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function qui(email) { return email ? String(email).split("@")[0] : "inconnu"; }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function saisie(balise, valeur, attrs) { var e = h(balise, attrs); e.value = valeur || ""; return e; }
  function liste(options, valeur) {
    if (valeur && !options.some(function (o) { return o[0] === valeur; })) options = options.concat([[valeur, valeur]]);
    var s = h("select", null, options.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    s.value = valeur; return s;
  }

  function charger() {
    return client.from("promptpedia_prompts").select("*").order("cree_le", { ascending: false }).then(function (r) {
      lignes = r.error ? null : r.data;
      dessiner(r.error);
    });
  }
  function dessiner(erreur) {
    vider(corps); vider(zoneFiltres);
    if (!lignes) {
      corps.appendChild(h("p", { class: "ea-alerte", text: "Les propositions n'ont pas pu être chargées" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    lignes.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; });
    STATUTS.forEach(function (s) {
      zoneFiltres.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", "aria-pressed": String(filtre === s[0]), text: s[1] + " (" + nb[s[0]] + ")", onclick: function () { filtre = s[0]; dessiner(); } }));
    });
    A.message(nb.en_attente ? nb.en_attente + (nb.en_attente > 1 ? " propositions" : " proposition") + " à valider, en haut de la page." : "Aucune proposition à valider.");
    var vus = lignes.filter(function (p) { return p.statut === filtre; });
    if (!vus.length) {
      corps.appendChild(h("p", { class: "ea-vide", text: filtre === "en_attente" ? "Aucune proposition en attente de validation." : filtre === "valide" ? "Aucune contribution publiée pour le moment. Le recueil de départ, lui, se modifie dans le dépôt." : "Aucune proposition refusée." }));
      return;
    }
    vus.forEach(function (p) { corps.appendChild(bloc(p)); });
  }
  function bloc(p) {
    var titre = saisie("input", p.titre, { type: "text", maxlength: "120" });
    var thematique = liste(paires(window.PROMPTPEDIA_THEMATIQUES, [[p.thematique || "", p.thematique || ""]]), p.thematique || "");
    var cible = liste(paires(window.PROMPTPEDIA_PUBLICS, [["entreprise", "Entreprise"], ["salarie", "Salarié"], ["interne", "Interne"]]), p.public_cible || "entreprise");
    var prompt = saisie("textarea", p.prompt, { maxlength: "6000", class: "ea-long" });
    var contexte = saisie("input", p.contexte, { type: "text", maxlength: "500" });
    var motif = saisie("input", p.motif_refus, { type: "text", maxlength: "300" });
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });

    function champs() {
      return { titre: titre.value.trim(), thematique: thematique.value, prompt: prompt.value.trim(), contexte: contexte.value.trim() || null, public_cible: cible.value };
    }
    function envoyer(maj, supprimer) {
      var c = champs();
      if (!supprimer && (c.titre.length < 3 || c.prompt.length < 20)) { retour.hidden = false; retour.textContent = "Le titre (3 caractères au moins) et le prompt (20 au moins) sont nécessaires."; return; }
      retour.hidden = true;
      var q = client.from("promptpedia_prompts");
      q = supprimer ? q.delete() : q.update(maj);
      q.eq("id", p.id).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) {
          retour.hidden = false;
          retour.textContent = "L'action n'a pas abouti" + (r.error ? " : " + r.error.message : " : droits insuffisants ou proposition déjà supprimée") + ".";
          return;
        }
        if (window.PromptpediaApp) window.PromptpediaApp.recharger();
        return charger();
      });
    }
    function traiter(statut) {
      var maj = champs();
      maj.statut = statut; maj.motif_refus = statut === "refuse" ? (motif.value.trim() || null) : null;
      maj.traite_le = new Date().toISOString(); maj.traite_par = A.email();
      envoyer(maj);
    }
    var etiq = { en_attente: ["À valider", "ea-jaune"], valide: ["Publiée", "ea-vert"], refuse: ["Refusée", "ea-rouge"] }[p.statut] || [p.statut, ""];
    return h("article", { class: "ea-bloc" }, [
      h("div", { class: "ea-bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
      h("p", { class: "ea-meta", text: "Proposé le " + quand(p.cree_le) + (p.auteur ? " par " + p.auteur : "") + (p.traite_le ? " · traité le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") }),
      h("div", { class: "ea-grille-3" }, [A.champ("Titre", titre), A.champ("Thématique", thematique), A.champ("Destinataire", cible)]),
      A.champ("Prompt", prompt),
      A.champ("Quand l'utiliser", contexte),
      p.statut === "valide" ? null : A.champ("Motif du refus (facultatif, non publié)", motif),
      retour,
      h("div", { class: "ea-bloc-actions" }, [
        p.statut === "valide"
          ? h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Enregistrer les corrections", onclick: function () { envoyer(champs()); } })
          : h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Valider et publier", onclick: function () { traiter("valide"); } }),
        p.statut === "refuse" ? null : h("button", { type: "button", class: "ea-btn ea-btn-contour", text: p.statut === "valide" ? "Retirer du recueil" : "Refuser", onclick: function () { traiter("refuse"); } }),
        h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: function () {
          if (confirm("Supprimer définitivement « " + (p.titre || "cette proposition") + " » ? Cette action ne peut pas être annulée.")) envoyer(null, true);
        } })
      ])
    ]);
  }

  A.surSession(function (session, c) {
    if (!session || panneau) return;
    client = c;
    corps = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les propositions" });
    panneau = h("section", { class: "ea-panneau", "aria-labelledby": "ea-moderation-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-moderation-titre", text: "Propositions des utilisateurs" }), h("span", { class: "ea-reserve", text: "Visible des admins seulement" }), zoneFiltres]),
      corps
    ]);
    var repere = document.querySelector("main .filtres"), main = document.querySelector("main");
    main.insertBefore(panneau, repere || main.firstChild);
    charger();
  });
})();
