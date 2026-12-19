/* Agenda : éléments réservés à l'administrateur connecté (mode administrateur commun, ../assets/admin.js).
   Un panneau « Événements proposés » s'ajoute en haut de la page pour lire les propositions de la table
   agenda_propositions, les marquer retenues ou refusées, ou les supprimer. Retenir ne publie rien :
   l'agenda affiché reste le fichier data/agenda.json, mis à jour par l'équipe. */
(function () {
  "use strict";
  var A = window.EIAdmin;
  if (!A) return;
  var h = A.h, client = null, lignes = null, filtre = "en_attente", panneau = null, corps = null, zoneFiltres = null;
  var STATUTS = [["en_attente", "À traiter"], ["retenue", "Retenues"], ["refusee", "Refusées"]];
  var FORMATS = { atelier: "Atelier", webinaire: "Webinaire", rencontre: "Rencontre", autre: "Autre" };
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function jour(iso) { var p = String(iso).split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? String(iso) : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function quand(iso) { var d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function qui(email) { return email ? String(email).split("@")[0] : "inconnu"; }
  function charger() {
    return client.from("agenda_propositions").select("*").order("jour", { ascending: true }).then(function (r) {
      lignes = r.error ? null : r.data; dessiner(r.error);
    });
  }
  function dessiner(erreur) {
    vider(corps); vider(zoneFiltres);
    if (!lignes) { corps.appendChild(h("p", { class: "ea-alerte", text: "Les propositions n'ont pas pu être chargées" + (erreur ? " (" + erreur.message + ")" : "") + "." })); return; }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    lignes.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; });
    STATUTS.forEach(function (s) {
      zoneFiltres.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", "aria-pressed": String(filtre === s[0]), text: s[1] + " (" + nb[s[0]] + ")", onclick: function () { filtre = s[0]; dessiner(); } }));
    });
    A.message(nb.en_attente ? nb.en_attente + (nb.en_attente > 1 ? " événements proposés" : " événement proposé") + " à traiter, en haut de la page." : "Aucun événement proposé à traiter.");
    var vus = lignes.filter(function (p) { return p.statut === filtre; });
    if (!vus.length) { corps.appendChild(h("p", { class: "ea-vide", text: "Aucune proposition dans cette liste." })); return; }
    vus.forEach(function (p) { corps.appendChild(bloc(p)); });
  }
  function bloc(p) {
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });
    function agir(maj, supprimer) {
      retour.hidden = true;
      var q = client.from("agenda_propositions");
      q = supprimer ? q.delete() : q.update(maj);
      q.eq("id", p.id).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) { retour.hidden = false; retour.textContent = "L'action n'a pas abouti" + (r.error ? " : " + r.error.message : "") + "."; return; }
        return charger();
      });
    }
    function marquer(statut) { agir({ statut: statut, traite_le: new Date().toISOString(), traite_par: A.email() }); }
    var etiq = { en_attente: ["À traiter", "ea-jaune"], retenue: ["Retenue", "ea-vert"], refusee: ["Refusée", "ea-rouge"] }[p.statut] || [p.statut, ""];
    var auteur = [p.prenom, p.fonction].filter(Boolean).join(", ");
    return h("article", { class: "ea-bloc" }, [
      h("div", { class: "ea-bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
      h("p", { class: "ea-meta", text: jour(p.jour) + " · " + (FORMATS[p.format] || p.format) + (p.lieu ? " · " + p.lieu : "") }),
      h("p", { text: p.description || "" }),
      h("p", { class: "ea-meta", text: "Proposé le " + quand(p.cree_le) + (auteur ? " par " + auteur : "") + (p.traite_le ? " · traité le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") }),
      retour,
      h("div", { class: "ea-bloc-actions" }, [
        p.statut === "retenue" ? null : h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Retenir", onclick: function () { marquer("retenue"); } }),
        p.statut === "refusee" ? null : h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Refuser", onclick: function () { marquer("refusee"); } }),
        h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: function () {
          if (confirm("Supprimer définitivement la proposition « " + (p.titre || "sans titre") + " » ? Cette action ne peut pas être annulée.")) agir(null, true);
        } })
      ])
    ]);
  }
  A.surSession(function (session, c) {
    if (!session || panneau) return;
    client = c;
    corps = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les propositions" });
    panneau = h("section", { class: "ea-panneau", "aria-labelledby": "ea-evenements-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-evenements-titre", text: "Événements proposés" }), h("span", { class: "ea-reserve", text: "Visible des administrateurs seulement" }), zoneFiltres]),
      h("p", { class: "ea-meta", text: "Retenir une proposition ne la publie pas : l'agenda affiché est mis à jour par l'équipe." }),
      corps
    ]);
    var main = document.querySelector("main");
    main.insertBefore(panneau, main.firstChild);
    charger();
  });
})();
