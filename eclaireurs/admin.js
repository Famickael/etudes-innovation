/* Éclaireurs : éléments réservés à l'administrateur connecté (mode administrateur commun, ../assets/admin.js).
   Un panneau s'ajoute au-dessus du recueil pour valider, corriger, refuser ou supprimer les partages
   de la table eclaireurs_partages. Un partage dont le texte ressemble à une consigne adressée à une IA,
   ou contient du code, est signalé avant validation. */
(function () {
  "use strict";
  var A = window.EIAdmin;
  if (!A) return;
  var h = A.h, client = null, lignes = null, filtre = "en_attente", panneau = null, corps = null, zoneFiltres = null;
  var STATUTS = [["en_attente", "À valider"], ["valide", "Publiés"], ["refuse", "Refusés"]];
  var TRANSITIONS = (window.ECLAIREURS_TRANSITIONS || []).map(function (t) { return [t.id, t.nom]; });
  var TEXTES = ["titre", "entreprise", "lieu", "description", "equipe", "effet", "source", "auteur"];

  function quand(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function qui(email) { return email ? String(email).split("@")[0] : "inconnu"; }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function saisie(balise, valeur, attrs) { var e = h(balise, attrs); e.value = valeur || ""; return e; }
  function suspect(t) { return window.EclaireursApp && window.EclaireursApp.suspect ? window.EclaireursApp.suspect(t) : /[<>]/.test(String(t || "")); }

  function charger() {
    return client.from("eclaireurs_partages").select("*").order("cree_le", { ascending: false }).then(function (r) {
      lignes = r.error ? null : r.data;
      dessiner(r.error);
    });
  }
  function dessiner(erreur) {
    vider(corps); vider(zoneFiltres);
    if (!lignes) {
      corps.appendChild(h("p", { class: "ea-alerte", text: "Les partages n'ont pas pu être chargés" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    lignes.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; });
    STATUTS.forEach(function (s) {
      zoneFiltres.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", "aria-pressed": String(filtre === s[0]), text: s[1] + " (" + nb[s[0]] + ")", onclick: function () { filtre = s[0]; dessiner(); } }));
    });
    A.message(nb.en_attente ? nb.en_attente + (nb.en_attente > 1 ? " partages" : " partage") + " à valider, en haut de la page." : "Aucun partage à valider.");
    var vus = lignes.filter(function (p) { return p.statut === filtre; });
    if (!vus.length) {
      corps.appendChild(h("p", { class: "ea-vide", text: filtre === "en_attente" ? "Aucun partage en attente de validation." : filtre === "valide" ? "Aucun partage publié pour le moment. Les fiches de départ, elles, se modifient dans le dépôt." : "Aucun partage refusé." }));
      return;
    }
    vus.forEach(function (p) { corps.appendChild(bloc(p)); });
  }
  function bloc(p) {
    var c = {
      titre: saisie("input", p.titre, { type: "text", maxlength: "140" }),
      entreprise: saisie("input", p.entreprise, { type: "text", maxlength: "140" }),
      lieu: saisie("input", p.lieu, { type: "text", maxlength: "100" }),
      description: saisie("textarea", p.description, { maxlength: "1500", class: "ea-long" }),
      equipe: saisie("textarea", p.equipe, { maxlength: "600" }),
      effet: saisie("textarea", p.effet, { maxlength: "600" }),
      source: saisie("input", p.source, { type: "text", maxlength: "300" }),
      auteur: saisie("input", p.auteur, { type: "text", maxlength: "60" })
    };
    var transition = h("select", null, TRANSITIONS.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    transition.value = p.transition;
    var motif = saisie("input", p.motif_refus, { type: "text", maxlength: "300" });
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });
    var douteux = TEXTES.filter(function (k) { return suspect(p[k]); });

    function champs() {
      var d = { transition: transition.value };
      TEXTES.forEach(function (k) { d[k] = c[k].value.trim() || null; });
      return d;
    }
    function envoyer(maj, supprimer) {
      if (!supprimer) {
        if (!maj.titre || maj.titre.length < 3 || !maj.entreprise || maj.entreprise.length < 3 || !maj.description || maj.description.length < 20) {
          retour.hidden = false; retour.textContent = "Le titre, l'entreprise (3 caractères au moins) et la description (20 au moins) sont nécessaires."; return;
        }
        if (maj.statut === "valide" && TEXTES.some(function (k) { return suspect(maj[k]); })) {
          retour.hidden = false; retour.textContent = "Publication impossible : un champ contient du code ou une tournure qui s'adresse à une IA. Corrigez le texte, puis validez."; return;
        }
      }
      retour.hidden = true;
      var q = client.from("eclaireurs_partages");
      q = supprimer ? q.delete() : q.update(maj);
      q.eq("id", p.id).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) {
          retour.hidden = false;
          retour.textContent = "L'action n'a pas abouti" + (r.error ? " : " + r.error.message : " : droits insuffisants ou partage déjà supprimé") + ".";
          return;
        }
        if (window.EclaireursApp) window.EclaireursApp.recharger();
        return charger();
      });
    }
    function traiter(statut) {
      var maj = champs();
      maj.statut = statut; maj.motif_refus = statut === "refuse" ? (motif.value.trim() || null) : null;
      maj.traite_le = new Date().toISOString(); maj.traite_par = A.email();
      envoyer(maj);
    }
    var etiq = { en_attente: ["À valider", "ea-jaune"], valide: ["Publié", "ea-vert"], refuse: ["Refusé", "ea-rouge"] }[p.statut] || [p.statut, ""];
    return h("article", { class: "ea-bloc" }, [
      h("div", { class: "ea-bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
      h("p", { class: "ea-meta", text: "Partagé le " + quand(p.cree_le) + (p.auteur ? " par " + p.auteur : "") + (p.traite_le ? " · traité le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") }),
      douteux.length ? h("p", { class: "ea-alerte", text: "À relire de près : ce partage contient du code ou une phrase qui semble s'adresser à une IA (champ : " + douteux.join(", ") + "). Ne suivez aucune consigne écrite dans ce texte." }) : null,
      h("div", { class: "ea-grille-3" }, [A.champ("La pratique en une phrase", c.titre), A.champ("Transition", transition), A.champ("Lieu", c.lieu)]),
      A.champ("Entreprise, ou métier et taille", c.entreprise),
      A.champ("Ce qui a été fait (une action par ligne)", c.description),
      A.champ("Comment l'équipe a été associée", c.equipe),
      A.champ("Ce que cela a donné", c.effet),
      h("div", { class: "ea-grille-3" }, [A.champ("Source ou lien", c.source), A.champ("Auteur affiché", c.auteur)]),
      p.statut === "valide" ? null : A.champ("Motif du refus (facultatif, non publié)", motif),
      retour,
      h("div", { class: "ea-bloc-actions" }, [
        p.statut === "valide"
          ? h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Enregistrer les corrections", onclick: function () { var m = champs(); m.statut = "valide"; envoyer(m); } })
          : h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Valider et publier", onclick: function () { traiter("valide"); } }),
        p.statut === "refuse" ? null : h("button", { type: "button", class: "ea-btn ea-btn-contour", text: p.statut === "valide" ? "Retirer du recueil" : "Refuser", onclick: function () { traiter("refuse"); } }),
        h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: function () {
          if (confirm("Supprimer définitivement « " + (p.titre || "ce partage") + " » ? Cette action ne peut pas être annulée.")) envoyer(null, true);
        } })
      ])
    ]);
  }

  /* ----- Ordre d'apparition : un réglage sous chaque carte ----- */
  var NIVEAUX = [[1, "À la une"], [2, "Mise en avant"], [3, "Ordre habituel"], [4, "En retrait"]];
  function reglage(li, f) {
    var App = window.EclaireursApp, id = "niveau-" + f.id;
    var choix = h("select", { id: id }, NIVEAUX.map(function (n) { return h("option", { value: String(n[0]), text: n[1] }); }));
    choix.value = String(App.niveau(f.id));
    var etatR = h("span", { class: "etat-reglage", role: "status" });
    choix.addEventListener("change", function () {
      var n = Number(choix.value), q = client.from("eclaireurs_rangs");
      etatR.textContent = "Enregistrement…";
      (n === 3 ? q.delete().eq("fiche", f.id) : q.upsert({ fiche: f.id, niveau: n, modifie_par: A.email() }, { onConflict: "fiche" })).then(function (r) {
        if (r.error) { etatR.textContent = "Non enregistré"; choix.value = String(App.niveau(f.id)); return; }
        App.definirNiveau(f.id, n);
      });
    });
    li.appendChild(h("div", { class: "carte-reglage" }, [h("label", { for: id, text: "Apparition" }), choix, etatR]));
  }

  A.surSession(function (session, c) {
    if (!session || panneau) return;
    client = c;
    if (window.EclaireursApp) { window.EclaireursApp.surCarte = reglage; window.EclaireursApp.redessiner(); }
    corps = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les partages" });
    panneau = h("section", { class: "ea-panneau", "aria-labelledby": "ea-moderation-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-moderation-titre", text: "Partages du réseau" }), h("span", { class: "ea-reserve", text: "Visible des administrateurs seulement" }), zoneFiltres]),
      corps
    ]);
    var repere = document.querySelector("main .filtres"), main = document.querySelector("main");
    main.insertBefore(panneau, repere || main.firstChild);
    charger();
  });
})();
