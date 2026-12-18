/* Portail : édition directe dans la page, pour un admin connecté (chargé par portail.js).
   « Modifier la page » rend les textes modifiables sur place et ajoute des outils aux carreaux ;
   « Enregistrer et publier » écrit le document dans la table portail_contenu. */
(function () {
  "use strict";
  var A = window.EIAdmin, C = window.EIContenu, cfg = window.EI_PRESENCE || {}, h = A.h;
  var CLE_CACHE = "ei-portail-contenu", CLE_MESSAGE = "ea-message";
  var ETATS = [["affiche", "Affiché"], ["nouveau", "Affiché avec l'étiquette « Nouveau »"], ["en-cours", "En cours (grisé, non cliquable)"], ["masque", "Masqué (invisible pour les utilisateurs)"]];
  var client = null, edition = false, modifie = false, outils = [], idsOrigine = {}, publie = null, champVideo = null;

  function quand(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function qui(email) { return email ? String(email).split("@")[0] : "inconnu"; }
  function marquer() {
    if (!modifie) A.message("Modifications non enregistrées.");
    modifie = true;
  }

  function barreRepos() {
    A.viderActions();
    A.action("Modifier la page", entrer, { principal: true });
    A.action("Historique", historique);
  }
  function barreEdition() {
    A.viderActions();
    A.action("Enregistrer et publier", publier, { principal: true });
    A.action("Annuler", annuler);
    A.action("Historique", historique);
  }

  /* ---------- Textes modifiables sur place ---------- */
  function editable(e, vide) {
    if (!e) return;
    e.setAttribute("contenteditable", "plaintext-only");
    if (e.contentEditable !== "plaintext-only") e.setAttribute("contenteditable", "true");
    e.setAttribute("spellcheck", "true");
    e.setAttribute("data-vide", vide || "Texte");
    e.classList.add("ea-editable");
    if (e.eaArme) return;
    e.eaArme = true;
    e.addEventListener("input", marquer);
    e.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); e.blur(); } });
    e.addEventListener("paste", function (ev) {
      ev.preventDefault();
      var t = ((ev.clipboardData || window.clipboardData).getData("text/plain") || "").replace(/\s+/g, " ");
      document.execCommand("insertText", false, t);
    });
    e.addEventListener("blur", function () { if (!e.textContent.trim()) e.textContent = ""; });
  }
  function boutonAjout(texte, action, classe) {
    return h("button", { type: "button", class: "ea-btn ea-btn-contour ea-ajout" + (classe ? " " + classe : ""), text: "+ " + texte, onclick: action });
  }
  function armerTextes() {
    var bloc = document.querySelector(".presentation-texte"), liste = document.querySelector(".reperes-liste"), figure = document.querySelector(".video");
    editable(document.getElementById("presentation-titre"), "Titre de la présentation");
    [].forEach.call(bloc.querySelectorAll("p"), function (p) { editable(p, "Paragraphe (laissez vide pour le retirer)"); });
    editable(figure.querySelector("figcaption"), "Légende de la vidéo");
    editable(document.getElementById("reperes-titre"), "Titre de la rubrique");
    [].forEach.call(liste.querySelectorAll(".repere"), function (li) {
      editable(li.querySelector("h3"), "Notion"); editable(li.querySelector("p"), "Explication (videz les deux textes pour retirer le repère)");
    });
    editable(document.getElementById("pied-texte"), "Texte du pied de page");
    [].forEach.call(document.querySelectorAll("[data-texte]"), function (e) { editable(e, "Texte"); });

    var ajoutP = bloc.querySelector(".ea-ajout") || boutonAjout("Ajouter un paragraphe", function () {
      if (bloc.querySelectorAll("p").length >= 6) return A.message("Six paragraphes au maximum.", true);
      var p = document.createElement("p"); bloc.insertBefore(p, ajoutP); editable(p, "Paragraphe (laissez vide pour le retirer)"); p.focus(); marquer();
    });
    bloc.appendChild(ajoutP);
    if (!liste.parentNode.querySelector(".ea-ajout")) liste.parentNode.appendChild(boutonAjout("Ajouter un repère", function () {
      if (liste.querySelectorAll(".repere").length >= 8) return A.message("Huit repères au maximum.", true);
      var li = h("li", { class: "repere" }, [h("h3"), h("p")]);
      liste.appendChild(li); armerTextes(); li.querySelector("h3").focus(); marquer();
    }, "ea-ajout-outil"));
    var carreaux = document.querySelector(".outils");
    if (!carreaux.parentNode.querySelector(".ea-ajout-carreau")) carreaux.parentNode.insertBefore(boutonAjout("Ajouter un carreau", function () {
      if (outils.length >= 24) return A.message("Vingt-quatre carreaux au maximum.", true);
      var n = 1; while (outils.some(function (o) { return o.id === "outil-" + n; })) n++;
      var o = { id: "outil-" + n, nom: "", fonction: "", lien: "", logo: "assets/symbole.svg", bulleTitre: "", bulleTexte: "", etat: "masque", verrou: false };
      outils.push(o); dessinerOutils(); marquer();
      A.message("Nouveau carreau, masqué pour l'instant : donnez-lui un nom, puis un lien et un affichage dans « Réglages ».");
      var noms = carreaux.querySelectorAll(".nom-texte"); noms[noms.length - 1].focus();
    }, "ea-ajout-outil ea-ajout-carreau"), carreaux.nextSibling);
    if (!champVideo) {
      champVideo = h("input", { type: "text", placeholder: "https://… ou ./assets/presentation.mp4" });
      champVideo.addEventListener("input", marquer);
      figure.appendChild(h("div", { class: "ea-lien-video" }, [A.champ("Lien de la vidéo", champVideo, "Une adresse en https:// ouvre la vidéo dans un nouvel onglet ; un fichier .mp4 déposé dans le dépôt est lu dans la page. Laissez vide tant que la vidéo n'est pas prête.")]));
    }
  }

  /* ---------- Carreaux ---------- */
  function deplacer(i, pas) {
    var j = i + pas;
    if (j < 0 || j >= outils.length) return;
    var x = outils[i]; outils[i] = outils[j]; outils[j] = x;
    dessinerOutils(); marquer();
  }
  function petit(texte, libelle, action, inactif, classe) {
    return h("button", { type: "button", class: "ea-btn " + (classe || "ea-btn-contour"), text: texte, "aria-label": libelle, title: libelle, onclick: action, disabled: inactif });
  }
  function dessinerOutils() {
    var liste = document.querySelector(".outils");
    while (liste.firstChild) liste.removeChild(liste.firstChild);
    outils.forEach(function (o, i) {
      var li = C.creerOutil(document, o, "", true);
      var nom = li.querySelector(".nom-texte"), fonction = li.querySelector(".fonction");
      editable(nom, "Nom"); editable(fonction, "Sous-titre");
      nom.addEventListener("input", function () { o.nom = nom.textContent; if (!idsOrigine[o.id] && !o.publie) o.id = C.identifiant(o.nom) || o.id; });
      fonction.addEventListener("input", function () { o.fonction = fonction.textContent; });
      li.appendChild(h("div", { class: "ea-outils-carreau" }, [
        petit("◀", "Reculer « " + o.nom + " »", function () { deplacer(i, -1); }, i === 0),
        petit("▶", "Avancer « " + o.nom + " »", function () { deplacer(i, 1); }, i === outils.length - 1),
        petit("Réglages", "Réglages de « " + o.nom + " » : lien, affichage, infobulle", function () { reglages(o); }),
        idsOrigine[o.id] ? null : petit("Supprimer", "Supprimer « " + o.nom + " »", function () {
          if (!confirm("Supprimer le carreau « " + (o.nom || "sans nom") + " » ?")) return;
          outils.splice(i, 1); dessinerOutils(); marquer();
        }, false, "ea-btn-danger ea-pousse")
      ]));
      liste.appendChild(li);
    });
    document.getElementById("nb-outils").textContent = outils.filter(function (o) { return o.etat === "affiche" || o.etat === "nouveau"; }).length;
  }
  function logos() {
    var l = { "assets/symbole.svg": 1 };
    outils.forEach(function (o) { if (C.logoValide(o.logo)) l[o.logo] = 1; });
    ["sismo", "ei-studio", "eureka", "certinno", "horizon", "promptpedia", "evalinno", "glossaire", "eclaireurs"].forEach(function (n) { l["assets/" + n + ".svg"] = 1; });
    return Object.keys(l).sort();
  }
  function reglages(o) {
    var f = A.fenetre("Réglages du carreau « " + (o.nom || "sans nom") + " »");
    var lien = h("input", { type: "text", placeholder: "https://… ou ./dossier/" }); lien.value = o.lien;
    var etat = h("select", null, ETATS.map(function (e) { return h("option", { value: e[0], text: e[1] }); })); etat.value = o.etat;
    var logo = h("select", null, logos().map(function (l) { return h("option", { value: l, text: l.replace("assets/", "").replace(".svg", "") }); })); logo.value = o.logo;
    var verrou = h("input", { type: "checkbox" }); verrou.checked = o.verrou;
    var bt = h("input", { type: "text", maxlength: "80" }); bt.value = o.bulleTitre;
    var bx = h("textarea", { maxlength: "600" }); bx.value = o.bulleTexte;
    var alerte = h("p", { class: "ea-alerte", role: "alert", hidden: true });
    f.corps.appendChild(h("div", null, [
      A.champ("Lien", lien, "L'adresse ouverte au clic. Une adresse en https:// s'ouvre dans un nouvel onglet ; un outil du portail s'écrit ./dossier/."),
      h("div", { class: "ea-grille" }, [
        A.champ("Affichage", etat),
        A.champ("Logo", logo, "Un nouveau logo doit d'abord être déposé dans le dossier assets du dépôt.")
      ]),
      h("label", { class: "ea-case" }, [verrou, "Afficher le cadenas (accès sur identifiant)"]),
      A.champ("Titre de l'infobulle", bt),
      A.champ("Texte de l'infobulle", bx, "L'explication qui apparaît au survol du carreau."),
      alerte
    ]));
    f.pied.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Annuler", onclick: function () { f.dialog.close(); } }));
    f.pied.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-jaune", text: "Appliquer", onclick: function () {
      var l = lien.value.trim();
      if (l && !C.lienValide(l)) { alerte.hidden = false; alerte.textContent = "Adresse attendue : https://… ou ./dossier/"; lien.focus(); return; }
      o.lien = l; o.etat = etat.value; o.logo = logo.value; o.verrou = verrou.checked; o.bulleTitre = bt.value.trim(); o.bulleTexte = bx.value.trim();
      f.dialog.close(); dessinerOutils(); marquer();
    } }));
    f.ouvrir();
  }

  /* ---------- Entrée et sortie du mode édition ---------- */
  function lireOrigine() {
    return fetch("index.html", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var ids = {};
      C.extraire(new DOMParser().parseFromString(t, "text/html")).outils.forEach(function (o) { ids[o.id] = 1; });
      return ids;
    }).catch(function () { return null; });
  }
  function fusionOutils(publies, presents) {
    var connus = {}, r = [];
    publies.forEach(function (o) { connus[o.id] = 1; o.publie = true; r.push(o); });
    presents.forEach(function (o) { if (!connus[o.id]) r.push(o); });
    return r;
  }
  function entrer() {
    if (edition) return Promise.resolve();
    A.message("Ouverture du mode édition…");
    return Promise.all([lireOrigine(), C.lirePublie(cfg)]).then(function (r) {
      var page = C.normaliser(C.extraire(document));
      publie = r[1];
      idsOrigine = r[0] || {};
      if (!r[0]) page.outils.forEach(function (o) { idsOrigine[o.id] = 1; });
      outils = fusionOutils(publie ? C.normaliser(publie.data).outils : [], page.outils);
      edition = true;
      document.body.classList.add("en-edition");
      armerTextes();
      champVideo.value = page.presentation.videoLien;
      dessinerOutils();
      barreEdition();
      A.message("Cliquez sur un texte pour le modifier. Rien n'est en ligne avant « Enregistrer et publier ».");
    }).catch(function (e) {
      A.message("Le mode édition n'a pas pu s'ouvrir (" + (e && e.message ? e.message : "erreur") + ").", true);
    });
  }
  function annuler() {
    if (modifie && !confirm("Abandonner vos modifications non enregistrées ?")) return;
    modifie = false; location.reload();
  }
  function publier() {
    var page = C.extraire(document), erreurs = [];
    page.presentation.videoLien = champVideo.value.trim();
    page.outils = outils;
    /* Les textes des autres pages du portail (page « Notre démarche ») sont gardés tels que publiés. */
    page.textes = Object.assign({}, publie && publie.data && publie.data.textes, page.textes);
    if (page.presentation.videoLien && !C.lienValide(page.presentation.videoLien)) erreurs.push("le lien de la vidéo");
    outils.forEach(function (o) {
      if (!String(o.nom).trim()) erreurs.push("le nom d'un carreau");
      else if (o.lien ? !C.lienValide(o.lien) : (o.etat !== "en-cours" && o.etat !== "masque")) erreurs.push("le lien de « " + o.nom.trim() + " » (bouton Réglages)");
    });
    if (erreurs.length) return A.message("À corriger avant de publier : " + erreurs.join(", ") + ".", true);
    A.message("Publication…");
    client.from("portail_contenu").upsert({ cle: "portail", data: C.normaliser(page) }).then(function (r) {
      if (r.error) throw r.error;
      return C.lirePublie(cfg);
    }).then(function (ligne) {
      try {
        if (ligne) localStorage.setItem(CLE_CACHE, JSON.stringify(ligne));
        sessionStorage.setItem(CLE_MESSAGE, "Publié. Le portail affiche cette version pour tout le monde.");
      } catch (e) {}
      modifie = false; location.reload();
    }).catch(function (e) {
      A.message("La publication a échoué (" + (e && e.message ? e.message : "erreur") + "). Vos modifications restent affichées.", true);
    });
  }
  window.addEventListener("beforeunload", function (e) { if (modifie) { e.preventDefault(); e.returnValue = ""; } });
  /* En mode édition, un clic dans la page ne doit jamais quitter la page. */
  document.addEventListener("click", function (e) {
    if (edition && e.target.closest && e.target.closest("main a")) e.preventDefault();
  });

  /* ---------- Historique ---------- */
  function restaurer(version) {
    entrer().then(function () {
      if (!edition) return;
      var d = C.normaliser(version.data);
      C.appliquer(document, Object.assign({}, d, { outils: [] }));
      armerTextes();
      champVideo.value = d.presentation.videoLien;
      if (d.outils.length) outils = fusionOutils(d.outils, outils);
      dessinerOutils(); marquer();
      A.message("Version du " + quand(version.updated_at) + " rechargée. Vérifiez-la, puis « Enregistrer et publier ».");
    });
  }
  function historique() {
    var f = A.fenetre("Historique du portail");
    f.corps.appendChild(h("p", { class: "ea-doux", text: "Chargement…" }));
    f.ouvrir();
    Promise.all([
      client.from("portail_contenu_historique").select("id,data,updated_at,updated_by").order("id", { ascending: false }).limit(30),
      C.lirePublie(cfg).catch(function () { return null; })
    ]).then(function (r) {
      var corps = f.corps, versions = r[0].data || [], enLigne = r[1];
      while (corps.firstChild) corps.removeChild(corps.firstChild);
      if (r[0].error) { corps.appendChild(h("p", { class: "ea-alerte", text: "L'historique n'a pas pu être chargé (" + r[0].error.message + ")." })); return; }
      corps.appendChild(h("p", { class: "ea-doux", text: enLigne
        ? "En ligne : version publiée le " + quand(enLigne.updated_at) + ". Chaque publication archive la version qu'elle remplace (30 dernières)."
        : "En ligne : la page d'origine, aucune modification publiée. Chaque publication archive la version qu'elle remplace (30 dernières)." }));
      if (!versions.length) corps.appendChild(h("p", { class: "ea-vide", text: "Aucune version antérieure pour le moment." }));
      else corps.appendChild(h("ul", { class: "ea-versions" }, versions.map(function (v) {
        return h("li", null, [h("strong", { text: quand(v.updated_at) }), h("span", { text: "par " + qui(v.updated_by) }),
          h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Recharger cette version", onclick: function () { f.dialog.close(); restaurer(v); } })]);
      })));
      f.pied.appendChild(h("button", { type: "button", class: "ea-btn ea-btn-danger", text: "Revenir à la page d'origine", disabled: !enLigne, onclick: function () {
        if (!confirm("Remettre en ligne la page d'origine du dépôt ? Les modifications publiées seront retirées (elles restent dans l'historique).")) return;
        client.from("portail_contenu").delete().eq("cle", "portail").then(function (x) {
          if (x.error) { A.message("Le retour à la page d'origine a échoué (" + x.error.message + ").", true); f.dialog.close(); return; }
          try { localStorage.removeItem(CLE_CACHE); sessionStorage.setItem(CLE_MESSAGE, "La page d'origine est de nouveau en ligne."); } catch (e) {}
          modifie = false; location.reload();
        });
      } }));
    });
  }

  /* ---------- Démarrage ---------- */
  A.surSession(function (session, c) {
    if (!session || client) return;
    client = c;
    barreRepos();
    var m = null;
    try { m = sessionStorage.getItem(CLE_MESSAGE); sessionStorage.removeItem(CLE_MESSAGE); } catch (e) {}
    A.message(m || "Vous voyez le portail comme tout le monde. « Modifier la page » rend les textes et les carreaux modifiables.");
  });
})();
