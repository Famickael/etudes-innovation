/* Eurêka : gestion des appels à idées et des idées reçues, dans la page elle-même.
   Deux façons d'y accéder, avec les mêmes panneaux :
   - l'équipe Études & Innovation, connectée en mode administrateur (../assets/admin.js) : elle voit tous les appels
     et toutes les idées, valide les appels créés par les collègues et gère les siens ;
   - toute personne qui a créé son appel (« Créer mon appel à idées ») : sans compte, grâce à une clé de gestion
     gardée dans son navigateur et dans son lien de gestion, elle ne voit et ne gère que son appel et ses idées.
   Tables eureka_appels et eureka_idees ; fonctions eureka_creer_appel, eureka_modifier_appel, eureka_gerer, eureka_moderer. */
(function () {
  "use strict";
  var A = window.EIAdmin;
  if (!A) return;
  var h = A.h, cfg = window.EI_PRESENCE || {};
  var REST = cfg.supabaseUrl && cfg.supabaseKey ? cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" : "";
  var CLE_STOCK = "eureka-gestion", UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  var source = null, admin = false, idees = null, appels = null, filtre = "en_attente";
  var panneauIdees = null, corpsIdees = null, zoneFiltres = null, panneauAppels = null, corpsAppels = null, annonce = null;
  var STATUTS = [["en_attente", "À relire"], ["publiee", "Publiées"], ["refusee", "Refusées"]];
  var SUIVIS = [["deposee", "Déposée"], ["etude", "À l'étude"], ["retenue", "Retenue"], ["non_retenue", "Non retenue"], ["projet", "Transformée en projet"]];
  var NATURES = [["selection", "Appel avec sélection : des idées sont retenues à la fin"], ["contribution", "Contribution à un projet : des idées pour le nourrir, sans sélection"]];
  var EQUIPES = [["libre", "Seul ou en équipe, au choix"], ["seul", "Seul uniquement"], ["obligatoire", "En équipe obligatoirement"]];
  var NOMS_PICTOS = { entreprise: "Entreprise", dialogue: "Dialogue", feuille: "Feuille (environnement)", accueil: "Accueil d'une personne", diplome: "Diplôme", donnees: "Données", hybride: "Écran (travail à distance)", parcours: "Parcours" };
  var NOMS_TEINTES = { "#2f80c2": "Bleu", "#c2185b": "Framboise", "#2e9d6a": "Vert", "#7b5ea7": "Violet", "#5a6b8c": "Ardoise", "#e07a1f": "Orange", "#4eb3c5": "Turquoise", "#b8860b": "Ocre" };

  /* ---------- Outils ---------- */
  function quand(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function qui(email) { return !email ? "inconnu" : email === "porteur" ? "le porteur de l'appel" : String(email).split("@")[0]; }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function saisie(balise, valeur, attrs) { var e = h(balise, attrs); e.value = valeur || ""; return e; }
  function liste(options, valeur) {
    if (valeur && !options.some(function (o) { return o[0] === valeur; })) options = options.concat([[valeur, valeur]]);
    var s = h("select", null, options.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    s.value = valeur; return s;
  }
  function jourLocal() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function jourLong(iso) { var d = new Date(iso + "T12:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function etatAppel(a) { var j = jourLocal(); return j < a.ouverture ? "À venir" : j <= a.echeance ? "Ouvert" : "Clos"; }
  function tirerCle() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var o = crypto.getRandomValues(new Uint8Array(16)), x;
    o[6] = (o[6] & 15) | 64; o[8] = (o[8] & 63) | 128;
    x = Array.prototype.map.call(o, function (n) { return ("0" + n.toString(16)).slice(-2); }).join("");
    return x.slice(0, 8) + "-" + x.slice(8, 12) + "-" + x.slice(12, 16) + "-" + x.slice(16, 20) + "-" + x.slice(20);
  }
  function cles() {
    var l = [];
    try { l = JSON.parse(localStorage.getItem(CLE_STOCK) || "[]"); } catch (e) { l = []; }
    return (Array.isArray(l) ? l : []).filter(function (c) { return UUID.test(String(c)); }).slice(0, 10);
  }
  function retenirCle(c) {
    var l = cles(); if (l.indexOf(c) < 0) l.push(c);
    try { localStorage.setItem(CLE_STOCK, JSON.stringify(l)); } catch (e) { /* navigation privée : le lien de gestion reste le moyen de revenir */ }
  }
  function lienGestion(c) { return location.origin + location.pathname + "#gerer=" + c; }
  function rpc(nom, corps) {
    if (!REST) return Promise.resolve({ error: { message: "service non raccordé" } });
    return fetch(REST + "rpc/" + nom, { method: "POST", headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify(corps), cache: "no-store" })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return r.ok ? { data: j } : { error: { message: j && j.message ? String(j.message).slice(0, 200) : "erreur " + r.status } }; }); })
      .catch(function () { return { error: { message: "connexion impossible" } }; });
  }

  /* ---------- Deux sources de données, une même interface ---------- */
  function sourceAdmin(client) {
    var ok = function (r) { return r.error ? r : (r.data && r.data.length ? { data: true } : { error: { message: "droits insuffisants ou élément déjà supprimé" } }); };
    return {
      lire: function () {
        return Promise.all([
          client.from("eureka_idees").select("*").order("cree_le", { ascending: false }),
          client.from("eureka_soutiens").select("idee"),
          client.from("eureka_appels").select("*").order("echeance", { ascending: true })
        ]).then(function (r) {
          if (r[0].error || r[2].error) return { error: r[0].error || r[2].error };
          var n = {};
          if (!r[1].error) r[1].data.forEach(function (s) { n[s.idee] = (n[s.idee] || 0) + 1; });
          r[0].data.forEach(function (i) { i.soutiens = n[i.id] || 0; });
          return { data: { idees: r[0].data, appels: r[2].data } };
        });
      },
      majIdee: function (i, maj) { maj.traite_le = new Date().toISOString(); maj.traite_par = A.email(); return client.from("eureka_idees").update(maj).eq("id", i.id).select("id").then(ok); },
      supprimerIdee: function (i) { return client.from("eureka_idees").delete().eq("id", i.id).select("id").then(ok); },
      creerAppel: function (c) {
        var racine = c.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
        if (racine.length < 2) racine = "appel";
        var pris = (appels || []).map(function (a) { return a.id; }), id = racine, n = 2;
        while (pris.indexOf(id) >= 0) id = racine + "-" + (n++);
        c.id = id; c.modifie_le = new Date().toISOString(); c.modifie_par = A.email();
        return client.from("eureka_appels").insert(c).select("id").then(ok);
      },
      majAppel: function (a, c) { c.modifie_le = new Date().toISOString(); c.modifie_par = A.email(); return client.from("eureka_appels").update(c).eq("id", a.id).select("id").then(ok); },
      supprimerAppel: function (a) { return client.from("eureka_appels").delete().eq("id", a.id).select("id").then(ok); }
    };
  }
  function sourcePorteur() {
    var oui = function (r) { return r.error ? r : (r.data === true ? { data: true } : { error: { message: "cet élément ne dépend pas de votre lien de gestion" } }); };
    return {
      lire: function () {
        return Promise.all(cles().map(function (c) { return rpc("eureka_gerer", { p_cle: c }).then(function (r) { return { cle: c, r: r }; }); })).then(function (l) {
          var d = { idees: [], appels: [] }, erreur = null, parAppel = {};
          l.forEach(function (x) {
            if (x.r.error || !x.r.data) { erreur = x.r.error || { message: "lecture impossible" }; return; }
            (x.r.data.appels || []).forEach(function (a) { a._cle = x.cle; parAppel[a.id] = x.cle; d.appels.push(a); });
            (x.r.data.idees || []).forEach(function (i) { i._cle = parAppel[i.appel]; d.idees.push(i); });
          });
          return erreur && !d.appels.length ? { error: erreur } : { data: d };
        });
      },
      majIdee: function (i, maj) { return rpc("eureka_moderer", { p_cle: i._cle, p_idee: i.id, p: maj }).then(oui); },
      supprimerIdee: function (i) { return rpc("eureka_moderer", { p_cle: i._cle, p_idee: i.id, p: { supprimer: true } }).then(oui); },
      creerAppel: function (c) {
        var cle = cles()[0] || tirerCle();
        return rpc("eureka_creer_appel", { p_cle: cle, p: c }).then(function (r) { if (!r.error) retenirCle(cle); return r; });
      },
      majAppel: function (a, c) { return rpc("eureka_modifier_appel", { p_cle: a._cle, p_id: a.id, p: c }).then(oui); },
      supprimerAppel: null
    };
  }

  /* ---------- Chargement et panneaux ---------- */
  function charger() {
    return source.lire().then(function (r) {
      idees = r.error ? null : r.data.idees; appels = r.error ? null : r.data.appels;
      dessinerAppels(r.error); dessinerIdees(r.error);
    });
  }
  function rafraichir() { if (window.EurekaApp) window.EurekaApp.recharger(); return charger(); }
  function nomAppel(id) {
    var a = (appels || []).filter(function (x) { return x.id === id; })[0];
    if (a) return a.titre;
    a = (Array.isArray(window.EUREKA_APPELS) ? window.EUREKA_APPELS : []).filter(function (x) { return x.id === id; })[0];
    return a ? a.titre : id;
  }
  function choixAppels() {
    var vus = {}, l = [];
    (appels || []).concat(Array.isArray(window.EUREKA_APPELS) ? window.EUREKA_APPELS : []).forEach(function (a) { if (!vus[a.id]) { vus[a.id] = 1; l.push([String(a.id), String(a.titre || a.id)]); } });
    return l;
  }

  function dessinerIdees(erreur) {
    vider(corpsIdees); vider(zoneFiltres);
    if (!idees) {
      corpsIdees.appendChild(h("p", { class: "ea-alerte", text: "Les idées n'ont pas pu être chargées" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    idees.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; });
    STATUTS.forEach(function (s) {
      zoneFiltres.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", "aria-pressed": String(filtre === s[0]), text: s[1] + " (" + nb[s[0]] + ")", onclick: function () { filtre = s[0]; dessinerIdees(); } }));
    });
    if (admin) A.message(nb.en_attente ? nb.en_attente + (nb.en_attente > 1 ? " idées" : " idée") + " à relire, en haut de la page." : "Aucune idée à relire.");
    var vus = idees.filter(function (p) { return p.statut === filtre; });
    if (!vus.length) {
      corpsIdees.appendChild(h("p", { class: "ea-vide", text: filtre === "en_attente" ? "Aucune idée en attente de relecture." : filtre === "publiee" ? "Aucune idée publiée pour le moment." : "Aucune idée refusée." }));
      return;
    }
    vus.forEach(function (p) { corpsIdees.appendChild(blocIdee(p)); });
  }
  function blocIdee(p) {
    var appel = admin ? liste(choixAppels(), p.appel || "") : null;
    var titre = saisie("input", p.titre, { type: "text", maxlength: "90" });
    var resume = saisie("textarea", p.resume, { maxlength: "800" });
    var benefice = saisie("input", p.benefice, { type: "text", maxlength: "200" });
    var hypothese = saisie("input", p.hypothese, { type: "text", maxlength: "300" });
    var fonction = saisie("input", p.fonction, { type: "text", maxlength: "80" });
    var prenom = saisie("input", p.prenom, { type: "text", maxlength: "40" });
    var equipe = saisie("input", p.equipe, { type: "text", maxlength: "200" });
    var suivi = liste(SUIVIS.slice(), p.suivi || "deposee");
    var justification = saisie("input", p.justification, { type: "text", maxlength: "500" });
    var lien = saisie("input", p.lien_projet, { type: "text", maxlength: "300", placeholder: "https://…" });
    var motif = saisie("input", p.motif_refus, { type: "text", maxlength: "500" });
    var retour = h("p", { class: "ea-alerte", role: "alert", hidden: true });

    function refuser(texte) { retour.hidden = false; retour.textContent = texte; return null; }
    function champs() {
      var c = {
        titre: titre.value.trim(), resume: resume.value.trim(), benefice: benefice.value.trim() || null,
        hypothese: hypothese.value.trim() || null, fonction: fonction.value.trim(), prenom: prenom.value.trim() || null, equipe: equipe.value.trim() || null,
        suivi: suivi.value, justification: justification.value.trim() || null, lien_projet: lien.value.trim() || null
      };
      if (appel) c.appel = appel.value;
      if (c.titre.length < 3 || c.resume.length < 20 || c.fonction.length < 2) return refuser("Le titre (3 caractères au moins), la description (20 au moins) et la fonction (2 au moins) sont nécessaires.");
      if ([c.titre, c.resume, c.benefice, c.hypothese, c.fonction, c.prenom, c.equipe, c.justification].some(function (v) { return v && /[<>]/.test(v); })) return refuser("Les chevrons (< ou >) ne sont pas acceptés : seul du texte simple est publié.");
      if (c.suivi === "non_retenue" && !c.justification) return refuser("Une idée non retenue s'affiche avec une phrase d'explication : renseignez « Suite donnée ».");
      if (c.lien_projet && !/^https:\/\/[^\s<>"]+$/.test(c.lien_projet)) return refuser("Le lien vers la fiche du projet doit commencer par https:// et ne contenir aucun espace.");
      return c;
    }
    function fin(r) { if (r.error) { refuser("L'action n'a pas abouti : " + r.error.message + "."); return; } return rafraichir(); }
    function traiter(statut) {
      var maj = champs();
      if (!maj) return;
      retour.hidden = true;
      if (statut) { maj.statut = statut; maj.motif_refus = statut === "refusee" ? (motif.value.trim() || null) : null; }
      else { maj.statut = p.statut; maj.motif_refus = p.motif_refus || null; }
      source.majIdee(p, maj).then(fin);
    }
    var etiq = { en_attente: ["À relire", "ea-jaune"], publiee: ["Publiée", "ea-vert"], refusee: ["Refusée", "ea-rouge"] }[p.statut] || [p.statut, ""];
    var n = p.soutiens || 0;
    return h("article", { class: "ea-bloc" }, [
      h("div", { class: "ea-bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
      h("p", { class: "ea-meta", text: (admin ? "" : nomAppel(p.appel) + " · ") + "Déposée le " + quand(p.cree_le) + (p.traite_le ? " · traitée le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") + (p.statut === "publiee" ? " · " + n + (n > 1 ? " soutiens" : " soutien") : "") }),
      appel ? h("div", { class: "ea-grille" }, [A.champ("Appel à idées", appel), A.champ("Titre", titre)]) : A.champ("Titre", titre),
      A.champ("Description", resume),
      h("div", { class: "ea-grille" }, [A.champ("Bénéfice attendu (facultatif)", benefice), A.champ("Ce qu'il faudrait vérifier (facultatif)", hypothese)]),
      h("div", { class: "ea-grille-3" }, [A.champ("Fonction ou métier (publié)", fonction), A.champ("Prénom ou initiales (publié)", prenom), A.champ("Équipe (publiée)", equipe)]),
      h("div", { class: "ea-grille-3" }, [
        A.champ("Suivi (publié)", suivi),
        A.champ("Suite donnée (publiée)", justification, "Nécessaire si l'idée n'est pas retenue."),
        A.champ("Fiche du projet dans Studio", lien, "Affichée si l'idée est transformée en projet.")
      ]),
      p.statut === "publiee" ? null : A.champ("Motif du refus (facultatif, non publié)", motif),
      retour,
      h("div", { class: "ea-bloc-actions" }, [
        p.statut === "publiee"
          ? h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Enregistrer les corrections", onclick: function () { traiter(null); } })
          : h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Publier", onclick: function () { traiter("publiee"); } }),
        p.statut === "refusee" ? null : h("button", { type: "button", class: "ea-btn ea-btn-contour", text: p.statut === "publiee" ? "Retirer de la publication" : "Refuser", onclick: function () { traiter("refusee"); } }),
        h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: function () {
          if (confirm("Supprimer définitivement « " + (p.titre || "cette idée") + " » et ses soutiens ? Cette action ne peut pas être annulée.")) source.supprimerIdee(p).then(fin);
        } })
      ])
    ]);
  }

  function dessinerAppels(erreur) {
    vider(corpsAppels);
    if (annonce) corpsAppels.appendChild(h("p", { class: "ea-annonce", role: "status", text: annonce }));
    if (!appels) {
      corpsAppels.appendChild(h("p", { class: "ea-alerte", text: "Les appels n'ont pas pu être chargés" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    if (!appels.length) {
      corpsAppels.appendChild(h("p", { class: "ea-vide", text: admin ? "Aucun appel créé pour le moment." : "Aucun appel n'est lié à ce navigateur." }));
      return;
    }
    appels.forEach(function (a) {
      var nb = (idees || []).filter(function (i) { return i.appel === a.id; }).length;
      var aValider = !a.publie && !a.valide_le && (!admin || !!a.cle);
      var etiq = a.publie ? ["Publié", "ea-vert"] : aValider ? [admin ? "À valider" : "En attente de validation", "ea-jaune"] : [admin ? "Brouillon" : "Retiré de la page", "ea-jaune"];
      var sansBilan = etatAppel(a) === "Clos" && !a.bilan;
      var copie = h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Copier mon lien de gestion", onclick: function () {
        var fait = function () { copie.textContent = "Lien copié"; setTimeout(function () { copie.textContent = "Copier mon lien de gestion"; }, 2500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lienGestion(a._cle)).then(fait, function () { prompt("Votre lien de gestion :", lienGestion(a._cle)); });
        else prompt("Votre lien de gestion :", lienGestion(a._cle));
      } });
      corpsAppels.appendChild(h("article", { class: "ea-bloc" }, [
        h("div", { class: "ea-bloc-tete" }, [h("h3", { text: a.titre }), h("span", { class: "ea-etiquette " + etiq[1], text: etiq[0] })]),
        h("p", { class: "ea-meta", text: etatAppel(a) + " · du " + jourLong(a.ouverture) + " au " + jourLong(a.echeance) + " · " + a.porteur + " · " + nb + (nb > 1 ? " idées reçues" : " idée reçue") + (admin && a.cle ? " · créé par un collègue, qui relit lui-même ses idées" : "") }),
        !admin && aValider ? h("p", { class: "ea-champ-note", text: "L'équipe Études & Innovation valide votre appel avant sa mise en ligne. Vous pouvez encore le modifier." }) : null,
        !admin ? h("p", { class: "ea-champ-note", text: "Gardez votre lien de gestion : il vous permet de retrouver cet appel depuis un autre poste, ou de le confier à un collègue de votre équipe." }) : null,
        sansBilan ? h("p", { class: "ea-alerte", text: "Cet appel est clos : renseignez son bilan (idées reçues, idées retenues, ce qu'elles deviennent)." }) : null,
        h("div", { class: "ea-bloc-actions" }, [
          admin && aValider ? h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Valider et publier", onclick: function () {
            source.majAppel(a, { publie: true, valide_le: new Date().toISOString() }).then(function (r) { if (r.error) { A.message("La validation n'a pas abouti : " + r.error.message, true); return; } rafraichir(); });
          } }) : null,
          h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Modifier", onclick: function () { fiche(a); } }),
          !admin && a._cle ? copie : null
        ])
      ]));
    });
  }

  /* ---------- Fiche d'un appel : création ou modification ---------- */
  function fiche(a) {
    var creation = !a;
    a = a || { ouverture: jourLocal(), publie: true, picto: "dialogue", teinte: "#2f80c2", nature: "selection", equipe: "libre", attendus: [], criteres: [] };
    var parAdmin = admin;
    var f = A.fenetre(creation ? (parAdmin ? "Créer un appel à idées" : "Créer mon appel à idées") : "Modifier l'appel à idées");
    var titre = saisie("input", a.titre, { type: "text", maxlength: "90" });
    var porteur = saisie("input", a.porteur, { type: "text", maxlength: "80", placeholder: "Direction, service ou projet qui pose la question" });
    var nature = liste(NATURES.slice(), a.nature || "selection");
    var equipe = liste(EQUIPES.slice(), a.equipe || "libre");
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
    var bouton = h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: creation ? (parAdmin ? "Créer l'appel" : "Envoyer mon appel") : "Enregistrer", onclick: enregistrer });
    var blocSelection = h("div", { class: "ea-grille" }, [A.champ("Qui sélectionne (facultatif)", selQui), A.champ("Mois de la sélection", selQuand)]);
    function ajuster() { blocSelection.hidden = nature.value !== "selection"; }
    nature.addEventListener("change", ajuster); ajuster();
    function refuser(texte) { retour.hidden = false; retour.textContent = texte; bouton.disabled = false; return null; }
    function lignesDe(zone) { return zone.value.split(/\n+/).map(function (x) { return x.replace(/^\s*[-•*]\s*/, "").trim(); }).filter(Boolean); }
    function champs() {
      var avecSelection = nature.value === "selection";
      var c = {
        titre: titre.value.trim(), porteur: porteur.value.trim(), question: question.value.trim(), accroche: accroche.value.trim(), contexte: contexte.value.trim(),
        attendus: lignesDe(attendus), criteres: lignesDe(criteres), ouverture: ouverture.value, echeance: echeance.value,
        selection_qui: avecSelection ? (selQui.value.trim() || null) : null, selection_quand: avecSelection ? (selQuand.value || null) : null, bilan: bilan.value.trim() || null,
        picto: picto.value, teinte: teinte.value, nature: nature.value, equipe: equipe.value
      };
      if (parAdmin) c.publie = publie.checked;
      if (c.titre.length < 3 || c.porteur.length < 2) return refuser("Le titre (3 caractères au moins) et le porteur sont nécessaires.");
      if (c.question.length < 10 || c.accroche.length < 10 || c.contexte.length < 10) return refuser("La question posée, l'accroche et le contexte sont nécessaires (10 caractères au moins chacun).");
      if (!c.ouverture || !c.echeance) return refuser("Les dates d'ouverture et de clôture sont nécessaires.");
      if (c.echeance < c.ouverture) return refuser("La clôture ne peut pas précéder l'ouverture.");
      if (c.attendus.length > 8 || c.criteres.length > 8) return refuser("Huit lignes au plus pour les attendus comme pour les critères.");
      if (!!c.selection_qui !== !!c.selection_quand) return refuser("Pour afficher la sélection, renseignez à la fois qui sélectionne et le mois.");
      if (c.echeance < jourLocal() && (parAdmin ? c.publie : a.publie) && !c.bilan) return refuser("Cet appel est clos : son bilan est nécessaire.");
      if ([c.titre, c.porteur, c.question, c.accroche, c.contexte, c.selection_qui, c.bilan].concat(c.attendus, c.criteres).some(function (v) { return v && /[<>]/.test(v); })) return refuser("Les chevrons (< ou >) ne sont pas acceptés : seul du texte simple est publié.");
      return c;
    }
    function fin(r) {
      if (r.error) { refuser("L'action n'a pas abouti : " + r.error.message + "."); return; }
      f.dialog.close();
      if (!parAdmin && creation) {
        annonce = "Votre appel est enregistré. L'équipe Études & Innovation le valide avant sa mise en ligne. Vous le retrouvez ici, avec les idées qu'il recevra.";
        monter(false);
      }
      return rafraichir();
    }
    function enregistrer() {
      var c = champs();
      if (!c) return;
      retour.hidden = true; bouton.disabled = true;
      var src = source || sourcePorteur();
      (creation ? src.creerAppel(c) : src.majAppel(a, c)).then(fin);
    }
    function supprimer() {
      var nb = (idees || []).filter(function (i) { return i.appel === a.id; }).length;
      if (nb) return refuser("Cet appel a reçu " + nb + (nb > 1 ? " idées" : " idée") + " : il ne peut pas être supprimé. Décochez « Publié » pour le retirer de la page.");
      if (!confirm("Supprimer définitivement l'appel « " + a.titre + " » ? Cette action ne peut pas être annulée.")) return;
      source.supprimerAppel(a).then(fin);
    }
    [
      !parAdmin && creation ? h("p", { class: "ea-champ-note", text: "Une question précise, un porteur nommé, des dates réalistes et des critères annoncés d'avance : ce sont les appels qui reçoivent les meilleures idées. Aucune donnée confidentielle." }) : null,
      A.champ("Titre", titre, "À l'infinitif, comme « Simplifier le parcours des très petites entreprises »."),
      A.champ("Porteur", porteur),
      A.champ("Nature de l'appel", nature),
      A.champ("Participation", equipe),
      A.champ("La question posée", question, "Une seule question, précise."),
      A.champ("Accroche", accroche, "Deux phrases au plus, affichées au survol de la carte."),
      A.champ("Contexte", contexte, "Les faits qui expliquent la question."),
      A.champ("Ce que nous attendons", attendus, "Une ligne par attendu."),
      A.champ("Critères d'examen", criteres, "Une ligne par critère. Annoncés d'avance, ils rendent le choix compréhensible."),
      h("div", { class: "ea-grille" }, [A.champ("Ouverture", ouverture), A.champ("Clôture", echeance, "L'appel reste ouvert ce jour-là inclus.")]),
      blocSelection,
      h("div", { class: "ea-grille" }, [A.champ("Illustration de la carte", picto), A.champ("Couleur de la carte", teinte)]),
      creation && !parAdmin ? null : A.champ("Bilan (à la clôture)", bilan, "Idées reçues, idées retenues et ce qu'elles deviennent. Nécessaire une fois l'appel clos."),
      parAdmin ? h("label", { class: "ea-case" }, [publie, "Publié (visible de tous). Décoché, l'appel reste un brouillon."]) : null,
      retour
    ].forEach(function (e) { if (e) f.corps.appendChild(e); });
    f.pied.appendChild(h("div", { class: "ea-fenetre-actions" }, [
      !creation && parAdmin ? h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Supprimer", onclick: supprimer }) : null,
      h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Annuler", onclick: function () { f.dialog.close(); } }),
      bouton
    ]));
    f.ouvrir();
  }

  /* ---------- Montage des panneaux dans la page ---------- */
  function monter(estAdmin, client) {
    if (panneauIdees) return;
    admin = estAdmin; source = estAdmin ? sourceAdmin(client) : sourcePorteur();
    var reserve = estAdmin ? "Visible des administrateurs seulement" : "Visible de vous seulement";
    corpsIdees = h("div"); zoneFiltres = h("div", { class: "ea-filtres", role: "group", "aria-label": "Filtrer les idées" });
    panneauIdees = h("section", { class: "ea-panneau", "aria-labelledby": "ea-idees-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [h("h2", { id: "ea-idees-titre", text: estAdmin ? "Idées reçues" : "Idées reçues sur mes appels" }), h("span", { class: "ea-reserve", text: reserve }), zoneFiltres]),
      corpsIdees
    ]);
    corpsAppels = h("div");
    panneauAppels = h("section", { class: "ea-panneau", "aria-labelledby": "ea-appels-titre" }, [
      h("div", { class: "ea-panneau-tete" }, [
        h("h2", { id: "ea-appels-titre", text: estAdmin ? "Appels à idées" : "Mes appels à idées" }), h("span", { class: "ea-reserve", text: reserve }),
        estAdmin ? h("div", { class: "ea-filtres" }, [h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Créer un appel à idées", onclick: function () { fiche(null); } })]) : null
      ]),
      corpsAppels
    ]);
    var main = document.querySelector("main");
    main.insertBefore(panneauAppels, main.firstChild);
    main.insertBefore(panneauIdees, panneauAppels.nextSibling);
    if (estAdmin) A.action("Créer un appel à idées", function () { fiche(null); }, { principal: true });
    if (A.chargerStyle) A.chargerStyle();
  }

  /* Le lien de gestion (#gerer=clé) ajoute la clé à ce navigateur, puis disparaît de la barre d'adresse. */
  var m = /^#gerer=([0-9a-f-]{36})$/.exec(location.hash || "");
  if (m && UUID.test(m[1])) { retenirCle(m[1]); history.replaceState(null, "", location.pathname + location.search); }

  window.EurekaGestion = { creer: function () { fiche(null); } };

  A.surSession(function (session, c) {
    if (panneauIdees) return;
    if (session) { monter(true, c); charger(); }
    else if (cles().length) { monter(false); charger(); }
  });
})();
