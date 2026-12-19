/* Eurêka : éléments réservés à l'administrateur connecté (mode administrateur commun, ../assets/admin.js).
   La page reste celle de tout le monde ; un panneau « Idées reçues » s'ajoute au-dessus des appels pour publier,
   corriger, refuser ou supprimer les idées de la table eureka_idees, et indiquer la suite donnée à chacune.
   Un second panneau, « Appels à idées », sert à créer et modifier les appels (table eureka_appels) : les chefs de
   projet passent par l'équipe Études & Innovation, il n'y a pas de bouton de création pour les visiteurs. */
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

  /* ---------- Appels à idées : créés et modifiés par l'équipe (table eureka_appels) ---------- */
  var appelsBase = null, corpsAppels = null;
  var NOMS_PICTOS = { entreprise: "Entreprise", dialogue: "Dialogue", feuille: "Feuille (environnement)", accueil: "Accueil d'une personne", diplome: "Diplôme", donnees: "Données", hybride: "Écran (travail à distance)", parcours: "Parcours" };
  var NOMS_TEINTES = { "#2f80c2": "Bleu", "#c2185b": "Framboise", "#2e9d6a": "Vert", "#7b5ea7": "Violet", "#5a6b8c": "Ardoise", "#e07a1f": "Orange", "#4eb3c5": "Turquoise", "#b8860b": "Ocre" };
  function jourLocal() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function jourLong(iso) { var d = new Date(iso + "T12:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function etatAppel(a) { var j = jourLocal(); return j < a.ouverture ? "À venir" : j <= a.echeance ? "Ouvert" : "Clos"; }
  function identifiant(titre) {
    var racine = titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "appel";
    if (racine.length < 2) racine = "appel-" + racine;
    var pris = (appelsBase || []).map(function (a) { return a.id; }).concat((Array.isArray(window.EUREKA_APPELS) ? window.EUREKA_APPELS : []).map(function (a) { return a.id; }));
    var id = racine, n = 2;
    while (pris.indexOf(id) >= 0) id = racine + "-" + (n++);
    return id;
  }
  function chargerAppels() {
    return client.from("eureka_appels").select("*").order("echeance", { ascending: true }).then(function (r) {
      appelsBase = r.error ? null : r.data;
      dessinerAppels(r.error);
    });
  }
  function dessinerAppels(erreur) {
    vider(corpsAppels);
    if (!appelsBase) {
      corpsAppels.appendChild(h("p", { class: "ea-alerte", text: "Les appels n'ont pas pu être chargés" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    if (!appelsBase.length) {
      corpsAppels.appendChild(h("p", { class: "ea-vide", text: "Aucun appel créé pour le moment : la page montre les appels d'exemple. Ils disparaîtront dès que vous publierez votre premier appel." }));
      return;
    }
    appelsBase.forEach(function (a) {
      var nb = (lignes || []).filter(function (i) { return i.appel === a.id; }).length;
      var sansBilan = etatAppel(a) === "Clos" && !a.bilan;
      corpsAppels.appendChild(h("article", { class: "ea-bloc" }, [
        h("div", { class: "ea-bloc-tete" }, [
          h("h3", { text: a.titre }),
          h("span", { class: "ea-etiquette " + (a.publie ? "ea-vert" : "ea-jaune"), text: a.publie ? "Publié" : "Brouillon" })
        ]),
        h("p", { class: "ea-meta", text: etatAppel(a) + " · du " + jourLong(a.ouverture) + " au " + jourLong(a.echeance) + " · " + a.porteur + " · " + nb + (nb > 1 ? " idées reçues" : " idée reçue") }),
        sansBilan ? h("p", { class: "ea-alerte", text: "Cet appel est clos : renseignez son bilan (idées reçues, idées retenues, ce qu'elles deviennent)." }) : null,
        h("div", { class: "ea-bloc-actions" }, [h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Modifier", onclick: function () { fiche(a); } })])
      ]));
    });
  }
  function fiche(a) {
    var creation = !a;
    a = a || { ouverture: jourLocal(), publie: true, picto: "dialogue", teinte: "#2f80c2", attendus: [], criteres: [] };
    var f = A.fenetre(creation ? "Créer un appel à idées" : "Modifier l'appel à idées");
    var titre = saisie("input", a.titre, { type: "text", maxlength: "90" });
    var porteur = saisie("input", a.porteur, { type: "text", maxlength: "80", placeholder: "Direction ou service qui pose la question" });
    var question = saisie("textarea", a.question, { maxlength: "300" });
    var accroche = saisie("textarea", a.accroche, { maxlength: "300" });
    var contexte = saisie("textarea", a.contexte, { maxlength: "1200" });
    var attendus = saisie("textarea", (a.attendus || []).join("\n"), { maxlength: "1200" });
    var criteres = saisie("textarea", (a.criteres || []).join("\n"), { maxlength: "1200" });
    var ouverture = saisie("input", a.ouverture, { type: "date" });
    var echeance = saisie("input", a.echeance, { type: "date" });
    var selQui = saisie("input", a.selection_qui, { type: "text", maxlength: "80", placeholder: "le comité innovation" });
    var selQuand = saisie("input", a.selection_quand, { type: "month" });
    var bilan = saisie("textarea", a.bilan, { maxlength: "800" });
    var picto = liste(Object.keys(window.EUREKA_PICTOS || NOMS_PICTOS).map(function (k) { return [k, NOMS_PICTOS[k] || k]; }), a.picto);
    var teinte = liste((window.EUREKA_TEINTES || Object.keys(NOMS_TEINTES)).map(function (k) { return [k, NOMS_TEINTES[k] || k]; }), a.teinte);
    var publie = h("input", { type: "checkbox" }); publie.checked = a.publie !== false;
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });
    function refuser(texte) { retour.hidden = false; retour.textContent = texte; return null; }
    function lignesDe(zone) { return zone.value.split(/\n+/).map(function (x) { return x.replace(/^\s*[-•*]\s*/, "").trim(); }).filter(Boolean); }
    function champs() {
      var c = {
        titre: titre.value.trim(), porteur: porteur.value.trim(), question: question.value.trim(), accroche: accroche.value.trim(), contexte: contexte.value.trim(),
        attendus: lignesDe(attendus), criteres: lignesDe(criteres), ouverture: ouverture.value, echeance: echeance.value,
        selection_qui: selQui.value.trim() || null, selection_quand: selQuand.value || null, bilan: bilan.value.trim() || null,
        picto: picto.value, teinte: teinte.value, publie: publie.checked
      };
      if (c.titre.length < 3 || c.porteur.length < 2) return refuser("Le titre (3 caractères au moins) et le porteur sont nécessaires.");
      if (c.question.length < 10 || c.accroche.length < 10 || c.contexte.length < 10) return refuser("La question posée, l'accroche et le contexte sont nécessaires (10 caractères au moins chacun).");
      if (!c.ouverture || !c.echeance) return refuser("Les dates d'ouverture et de clôture sont nécessaires.");
      if (c.echeance < c.ouverture) return refuser("La clôture ne peut pas précéder l'ouverture.");
      if (c.attendus.length > 8 || c.criteres.length > 8) return refuser("Huit lignes au plus pour les attendus comme pour les critères.");
      if (!!c.selection_qui !== !!c.selection_quand) return refuser("Pour afficher la sélection, renseignez à la fois qui sélectionne et le mois.");
      if (c.echeance < jourLocal() && c.publie && !c.bilan) return refuser("Cet appel est clos : son bilan est nécessaire pour le publier.");
      if ([c.titre, c.porteur, c.question, c.accroche, c.contexte, c.selection_qui, c.bilan].concat(c.attendus, c.criteres).some(function (v) { return v && /[<>]/.test(v); })) return refuser("Les chevrons (< ou >) ne sont pas acceptés : seul du texte simple est publié.");
      return c;
    }
    function fin(r) {
      if (r.error || !r.data || !r.data.length) { refuser("L'action n'a pas abouti" + (r.error ? " : " + r.error.message : " : droits insuffisants") + "."); return; }
      f.dialog.close();
      if (window.EurekaApp) window.EurekaApp.recharger();
      return chargerAppels();
    }
    function enregistrer() {
      var c = champs();
      if (!c) return;
      retour.hidden = true;
      c.modifie_le = new Date().toISOString(); c.modifie_par = A.email();
      if (creation) { c.id = identifiant(c.titre); client.from("eureka_appels").insert(c).select("id").then(fin); }
      else client.from("eureka_appels").update(c).eq("id", a.id).select("id").then(fin);
    }
    function supprimer() {
      var nb = (lignes || []).filter(function (i) { return i.appel === a.id; }).length;
      if (nb) return refuser("Cet appel a reçu " + nb + (nb > 1 ? " idées" : " idée") + " : il ne peut pas être supprimé. Décochez « Publié » pour le retirer de la page.");
      if (!confirm("Supprimer définitivement l'appel « " + a.titre + " » ? Cette action ne peut pas être annulée.")) return;
      client.from("eureka_appels").delete().eq("id", a.id).select("id").then(fin);
    }
    [
      A.champ("Titre", titre, "À l'infinitif, comme « Simplifier le parcours des très petites entreprises »."),
      A.champ("Porteur", porteur),
      A.champ("La question posée", question, "Une seule question, précise."),
      A.champ("Accroche", accroche, "Deux phrases au plus, affichées au survol de la carte."),
      A.champ("Contexte", contexte, "Les faits qui expliquent la question. Aucune donnée confidentielle."),
      A.champ("Ce que nous attendons", attendus, "Une ligne par attendu."),
      A.champ("Critères d'examen", criteres, "Une ligne par critère."),
      h("div", { class: "ea-grille" }, [A.champ("Ouverture", ouverture), A.champ("Clôture", echeance, "L'appel reste ouvert ce jour-là inclus.")]),
      h("div", { class: "ea-grille" }, [A.champ("Qui sélectionne (facultatif)", selQui), A.champ("Mois de la sélection", selQuand)]),
      h("div", { class: "ea-grille" }, [A.champ("Illustration de la carte", picto), A.champ("Couleur de la carte", teinte)]),
      A.champ("Bilan (à la clôture)", bilan, "Idées reçues, idées retenues et ce qu'elles deviennent. Nécessaire une fois l'appel clos."),
      h("label", { class: "ea-case" }, [publie, "Publié (visible de tous). Décoché, l'appel reste un brouillon."]),
      retour
    ].forEach(function (e) { f.corps.appendChild(e); });
    f.pied.appendChild(h("div", { class: "ea-fenetre-actions" }, [
      creation ? null : h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: supprimer }),
      h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Annuler", onclick: function () { f.dialog.close(); } }),
      h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: creation ? "Créer l'appel" : "Enregistrer", onclick: enregistrer })
    ]));
    f.ouvrir();
  }

  A.surSession(function (session, c) {
    if (!session || panneau) return;
    client = c;
    corps = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les idées" });
    panneau = h("section", { class: "ea-panneau", "aria-labelledby": "ea-idees-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-idees-titre", text: "Idées reçues" }), h("span", { class: "ea-reserve", text: "Visible des administrateurs seulement" }), zoneFiltres]),
      corps
    ]);
    corpsAppels = h("div");
    var panneauAppels = h("section", { class: "ea-panneau", "aria-labelledby": "ea-appels-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [
        h("h2", { id: "ea-appels-titre", text: "Appels à idées" }), h("span", { class: "ea-reserve", text: "Visible des administrateurs seulement" }),
        h("div", { class: "ea-filtres" }, [h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Créer un appel à idées", onclick: function () { fiche(null); } })])
      ]),
      corpsAppels
    ]);
    var main = document.querySelector("main");
    main.insertBefore(panneau, main.firstChild);
    main.insertBefore(panneauAppels, panneau.nextSibling);
    A.action("Créer un appel à idées", function () { fiche(null); }, { principal: true });
    charger().then(chargerAppels);
  });
})();
