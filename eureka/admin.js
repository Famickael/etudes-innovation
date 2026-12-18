/* Eurêka : éléments réservés à l'administrateur connecté (mode administrateur commun, ../assets/admin.js).
   La page reste celle de tout le monde ; un panneau « Idées reçues » s'ajoute au-dessus des appels pour publier,
   corriger, refuser ou supprimer les idées de la table eureka_idees, et indiquer la suite donnée à chacune. */
(function () {
  "use strict";
  var A = window.EIAdmin;
  if (!A) return;
  var h = A.h, client = null, lignes = null, soutiens = {}, filtre = "en_attente", panneau = null, corps = null, zoneFiltres = null;
  var STATUTS = [["en_attente", "À relire"], ["publiee", "Publiées"], ["refusee", "Refusées"]];
  var SUIVIS = [["deposee", "Déposée"], ["etude", "À l'étude"], ["retenue", "Retenue"], ["non_retenue", "Non retenue"], ["projet", "Transformée en projet"]];

  function appels() {
    return (Array.isArray(window.EUREKA_APPELS) ? window.EUREKA_APPELS : []).map(function (a) { return [String(a.id), String(a.titre || a.id)]; });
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
    return Promise.all([
      client.from("eureka_idees").select("*").order("cree_le", { ascending: false }),
      client.from("eureka_soutiens").select("idee")
    ]).then(function (r) {
      lignes = r[0].error ? null : r[0].data;
      soutiens = {};
      if (!r[1].error) r[1].data.forEach(function (s) { soutiens[s.idee] = (soutiens[s.idee] || 0) + 1; });
      dessiner(r[0].error);
    });
  }
  function dessiner(erreur) {
    vider(corps); vider(zoneFiltres);
    if (!lignes) {
      corps.appendChild(h("p", { class: "ea-alerte", text: "Les idées n'ont pas pu être chargées" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    lignes.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; });
    STATUTS.forEach(function (s) {
      zoneFiltres.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", "aria-pressed": String(filtre === s[0]), text: s[1] + " (" + nb[s[0]] + ")", onclick: function () { filtre = s[0]; dessiner(); } }));
    });
    A.message(nb.en_attente ? nb.en_attente + (nb.en_attente > 1 ? " idées" : " idée") + " à relire, en haut de la page." : "Aucune idée à relire.");
    var vus = lignes.filter(function (p) { return p.statut === filtre; });
    if (!vus.length) {
      corps.appendChild(h("p", { class: "ea-vide", text: filtre === "en_attente" ? "Aucune idée en attente de relecture." : filtre === "publiee" ? "Aucune idée publiée pour le moment." : "Aucune idée refusée." }));
      return;
    }
    vus.forEach(function (p) { corps.appendChild(bloc(p)); });
  }
  function bloc(p) {
    var appel = liste(appels(), p.appel || "");
    var titre = saisie("input", p.titre, { type: "text", maxlength: "90" });
    var resume = saisie("textarea", p.resume, { maxlength: "800" });
    var benefice = saisie("input", p.benefice, { type: "text", maxlength: "200" });
    var hypothese = saisie("input", p.hypothese, { type: "text", maxlength: "300" });
    var fonction = saisie("input", p.fonction, { type: "text", maxlength: "80" });
    var prenom = saisie("input", p.prenom, { type: "text", maxlength: "40" });
    var suivi = liste(SUIVIS.slice(), p.suivi || "deposee");
    var justification = saisie("input", p.justification, { type: "text", maxlength: "500" });
    var lien = saisie("input", p.lien_projet, { type: "text", maxlength: "300", placeholder: "https://…" });
    var motif = saisie("input", p.motif_refus, { type: "text", maxlength: "500" });
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });

    function refuser(texte) { retour.hidden = false; retour.textContent = texte; return null; }
    function champs() {
      var c = {
        appel: appel.value, titre: titre.value.trim(), resume: resume.value.trim(), benefice: benefice.value.trim() || null,
        hypothese: hypothese.value.trim() || null, fonction: fonction.value.trim(), prenom: prenom.value.trim() || null,
        suivi: suivi.value, justification: justification.value.trim() || null, lien_projet: lien.value.trim() || null
      };
      if (c.titre.length < 3 || c.resume.length < 20 || c.fonction.length < 2) return refuser("Le titre (3 caractères au moins), la description (20 au moins) et la fonction (2 au moins) sont nécessaires.");
      if ([c.titre, c.resume, c.benefice, c.hypothese, c.fonction, c.prenom, c.justification].some(function (v) { return v && /[<>]/.test(v); })) return refuser("Les chevrons (< ou >) ne sont pas acceptés : seul du texte simple est publié.");
      if (c.suivi === "non_retenue" && !c.justification) return refuser("Une idée non retenue s'affiche avec une phrase d'explication : renseignez « Suite donnée ».");
      if (c.lien_projet && !/^https:\/\/[^\s<>"]+$/.test(c.lien_projet)) return refuser("Le lien vers la fiche du projet doit commencer par https:// et ne contenir aucun espace.");
      return c;
    }
    function envoyer(maj, supprimer) {
      retour.hidden = true;
      var q = client.from("eureka_idees");
      q = supprimer ? q.delete() : q.update(maj);
      q.eq("id", p.id).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) {
          refuser("L'action n'a pas abouti" + (r.error ? " : " + r.error.message : " : droits insuffisants ou idée déjà supprimée") + ".");
          return;
        }
        if (window.EurekaApp) window.EurekaApp.recharger();
        return charger();
      });
    }
    function traiter(statut) {
      var maj = champs();
      if (!maj) return;
      maj.statut = statut; maj.motif_refus = statut === "refusee" ? (motif.value.trim() || null) : null;
      maj.traite_le = new Date().toISOString(); maj.traite_par = A.email();
      envoyer(maj);
    }
    var etiq = { en_attente: ["À relire", "ea-jaune"], publiee: ["Publiée", "ea-vert"], refusee: ["Refusée", "ea-rouge"] }[p.statut] || [p.statut, ""];
    var n = soutiens[p.id] || 0;
    return h("article", { class: "ea-bloc" }, [
      h("div", { class: "ea-bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
      h("p", { class: "ea-meta", text: "Déposée le " + quand(p.cree_le) + (p.traite_le ? " · traitée le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") + (p.statut === "publiee" ? " · " + n + (n > 1 ? " soutiens" : " soutien") : "") }),
      h("div", { class: "ea-grille" }, [A.champ("Appel à idées", appel), A.champ("Titre", titre)]),
      A.champ("Description", resume),
      h("div", { class: "ea-grille" }, [A.champ("Bénéfice attendu (facultatif)", benefice), A.champ("Ce qu'il faudrait vérifier (facultatif)", hypothese)]),
      h("div", { class: "ea-grille" }, [A.champ("Fonction ou métier (publié)", fonction), A.champ("Prénom ou initiales (publié, facultatif)", prenom)]),
      h("div", { class: "ea-grille-3" }, [
        A.champ("Suivi (publié)", suivi),
        A.champ("Suite donnée (publiée)", justification, "Nécessaire si l'idée n'est pas retenue."),
        A.champ("Fiche du projet dans Studio", lien, "Affichée si l'idée est transformée en projet.")
      ]),
      p.statut === "publiee" ? null : A.champ("Motif du refus (facultatif, non publié)", motif),
      retour,
      h("div", { class: "ea-bloc-actions" }, [
        p.statut === "publiee"
          ? h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Enregistrer les corrections", onclick: function () { var c = champs(); if (c) envoyer(c); } })
          : h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Publier", onclick: function () { traiter("publiee"); } }),
        p.statut === "refusee" ? null : h("button", { type: "button", class: "ea-btn ea-btn-contour", text: p.statut === "publiee" ? "Retirer de la publication" : "Refuser", onclick: function () { traiter("refusee"); } }),
        h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: function () {
          if (confirm("Supprimer définitivement « " + (p.titre || "cette idée") + " » et ses soutiens ? Cette action ne peut pas être annulée.")) envoyer(null, true);
        } })
      ])
    ]);
  }

  A.surSession(function (session, c) {
    if (!session || panneau) return;
    client = c;
    corps = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les idées" });
    panneau = h("section", { class: "ea-panneau", "aria-labelledby": "ea-idees-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-idees-titre", text: "Idées reçues" }), h("span", { class: "ea-reserve", text: "Visible des administrateurs seulement" }), zoneFiltres]),
      corps
    ]);
    var main = document.querySelector("main");
    main.insertBefore(panneau, main.firstChild);
    charger();
  });
})();
