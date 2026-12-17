/* Administration du portail : connexion (comptes EI Studio), contenu de la page (CMS),
   carreaux des outils, tri des propositions de Promptpédia, historique des versions. */
(function () {
  "use strict";
  var C = window.EIContenu, cfg = window.EI_PRESENCE || {};
  var ETATS = [["affiche", "Affiché"], ["nouveau", "Affiché avec l'étiquette « Nouveau »"], ["en-cours", "En cours (grisé, non cliquable)"], ["masque", "Masqué"]];
  var PUBLICS = [["entreprise", "Entreprise"], ["salarie", "Salarié"], ["interne", "Interne"]];
  var STATUTS = [["en_attente", "En attente"], ["valide", "Validés"], ["refuse", "Refusés"]];

  function $(id) { return document.getElementById(id); }
  function h(balise, attrs, enfants) {
    var e = document.createElement(balise), k, v;
    for (k in (attrs || {})) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    (enfants || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function aide(texte) {
    return h("span", { class: "aide", tabindex: "0", "aria-label": "Aide : " + texte }, ["?", h("span", { class: "bulle", role: "tooltip", text: texte })]);
  }
  /* Champ de saisie : opt = { multi, long, max, aide, note, valide(v) → message d'erreur ou "" } */
  function champ(lib, valeur, surSaisie, opt) {
    opt = opt || {};
    var saisie = h(opt.multi ? "textarea" : "input", { maxlength: opt.max || null, type: opt.multi ? null : "text", class: opt.long ? "long" : null, placeholder: opt.placeholder || null, list: opt.list || null });
    saisie.value = valeur || "";
    var note = h("span", { class: "champ-note", text: opt.note || "" });
    var boite = h("label", { class: "champ" }, [h("span", { class: "champ-lib" }, [lib, opt.aide ? aide(opt.aide) : null]), saisie, note]);
    function controler() {
      var err = opt.valide ? opt.valide(saisie.value.trim()) : "";
      boite.classList.toggle("champ-erreur", !!err);
      note.textContent = err || opt.note || "";
    }
    saisie.addEventListener("input", function () { controler(); surSaisie(saisie.value); });
    controler();
    return boite;
  }
  function choix(lib, options, valeur, surChoix, texteAide) {
    var s = h("select", null, options.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    s.value = valeur;
    s.addEventListener("change", function () { surChoix(s.value); });
    return h("label", { class: "champ" }, [h("span", { class: "champ-lib" }, [lib, texteAide ? aide(texteAide) : null]), s]);
  }
  function bouton(texte, classe, action, attrs) {
    var a = { type: "button", class: "btn " + classe, text: texte, onclick: action };
    for (var k in (attrs || {})) a[k] = attrs[k];
    return h("button", a);
  }
  function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function quand(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function qui(email) { return email ? String(email).split("@")[0] : "inconnu"; }
  function copie(o) { return JSON.parse(JSON.stringify(o)); }

  if (!window.supabase || !C || !cfg.supabaseUrl || !cfg.supabaseKey) { $("indisponible").hidden = false; return; }

  var client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { storage: window.sessionStorage, storageKey: "ei-portail-admin", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  var domaine = new URL(cfg.supabaseUrl).host;
  var session = null;
  var defaut = null, publie = null, brouillon = null, reference = "";

  /* ---------- Connexion ---------- */
  function montrerConnexion(message) {
    $("espace").hidden = true; $("compte").hidden = true; $("connexion").hidden = false;
    var err = $("connexion-erreur");
    err.hidden = !message; err.textContent = message || "";
    $("identifiant").focus();
  }
  function estMembre() {
    return client.rpc("is_member").then(function (r) {
      if (!r.error) return r.data === true;
      return client.from("members").select("email", { count: "exact", head: true }).then(function (m) { return !m.error && m.count > 0; });
    });
  }
  function entrer(s) {
    return estMembre().then(function (ok) {
      if (!ok) {
        return client.auth.signOut().then(function () { montrerConnexion("Ce compte ne fait pas partie de l'équipe Études & Innovation."); });
      }
      session = s;
      $("connexion").hidden = true; $("espace").hidden = false; $("compte").hidden = false;
      $("compte-nom").textContent = qui(s.user && s.user.email);
      return charger();
    });
  }
  $("form-connexion").addEventListener("submit", function (e) {
    e.preventDefault();
    var id = $("identifiant").value.trim().toLowerCase(), mdp = $("motdepasse").value, b = $("connexion-bouton");
    if (!id || !mdp) { montrerConnexion("Renseignez votre identifiant et votre mot de passe."); return; }
    b.disabled = true; b.textContent = "Connexion…";
    client.auth.signInWithPassword({ email: id.indexOf("@") > 0 ? id : id + "@" + domaine, password: mdp }).then(function (r) {
      $("motdepasse").value = "";
      if (r.error || !r.data.session) { montrerConnexion("Identifiant ou mot de passe incorrect."); return; }
      return entrer(r.data.session);
    }).catch(function () { montrerConnexion("La connexion a échoué. Vérifiez votre accès à Internet, puis réessayez."); })
      .then(function () { b.disabled = false; b.textContent = "Se connecter"; });
  });
  $("deconnexion").addEventListener("click", function () {
    if (aPublier() && !confirm("Vos modifications non publiées seront perdues. Vous déconnecter ?")) return;
    reference = brouillon ? JSON.stringify(C.normaliser(brouillon)) : "";
    client.auth.signOut().then(function () { session = null; montrerConnexion(""); });
  });

  /* ---------- Contenu : chargement, brouillon, publication ---------- */
  function fusion(base, doc) {
    if (!doc) return copie(base);
    var d = C.normaliser(doc), r = copie(base), connus = {};
    if (d.presentation.titre) r.presentation.titre = d.presentation.titre;
    if (d.presentation.paragraphes.length) r.presentation.paragraphes = d.presentation.paragraphes;
    if (d.presentation.videoLegende) r.presentation.videoLegende = d.presentation.videoLegende;
    r.presentation.videoLien = d.presentation.videoLien;
    if (d.outils.length) {
      d.outils.forEach(function (o) { connus[o.id] = 1; });
      r.outils = d.outils.concat(base.outils.filter(function (o) { return !connus[o.id]; }));
    }
    if (d.reperes.titre) r.reperes.titre = d.reperes.titre;
    if (d.reperes.items.length) r.reperes.items = d.reperes.items;
    if (d.pied) r.pied = d.pied;
    return r;
  }
  function aPublier() { return !!brouillon && JSON.stringify(C.normaliser(brouillon)) !== reference; }
  function etat(message, classe) {
    var e = $("etat");
    e.className = "barre-etat" + (classe ? " " + classe : "");
    e.textContent = message;
  }
  function majEtat() {
    var modifie = aPublier();
    $("publier").disabled = !modifie; $("annuler").disabled = !modifie;
    if (modifie) etat("Modifications non publiées", "a-publier");
    else if (publie) etat("Version en ligne publiée le " + quand(publie.updated_at) + " par " + qui(publie.updated_by) + ".");
    else etat("La page d'origine est en ligne : aucune modification publiée pour le moment.");
    envoyerApercu();
  }
  function modifier() { majEtat(); }

  function lireOrigine() {
    return fetch("../index.html", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      return C.normaliser(C.extraire(new DOMParser().parseFromString(t, "text/html")));
    });
  }
  function lirePublie() {
    return client.from("portail_contenu").select("data,updated_at,updated_by").eq("cle", "portail").maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function charger() {
    etat("Chargement…");
    return Promise.all([lireOrigine(), lirePublie()]).then(function (res) {
      defaut = res[0]; publie = res[1];
      brouillon = fusion(defaut, publie && publie.data);
      reference = JSON.stringify(C.normaliser(brouillon));
      dessinerPage(); dessinerOutils(); majEtat();
      chargerPrompts();
    }).catch(function (e) {
      etat("Le contenu n'a pas pu être chargé (" + (e && e.message ? e.message : "erreur") + "). Rechargez la page.");
    });
  }
  function erreursLiens() {
    var err = [];
    if (brouillon.presentation.videoLien && !C.lienValide(brouillon.presentation.videoLien)) err.push("le lien de la vidéo");
    brouillon.outils.forEach(function (o) {
      if (!o.nom.trim()) err.push("le nom d'un outil");
      else if (o.lien ? !C.lienValide(o.lien) : (o.etat !== "en-cours" && o.etat !== "masque")) err.push("le lien de « " + o.nom + " »");
    });
    return err;
  }
  $("publier").addEventListener("click", function () {
    var err = erreursLiens();
    if (err.length) { etat("À corriger avant de publier : " + err.join(", ") + "."); return; }
    var data = C.normaliser(brouillon);
    $("publier").disabled = true; etat("Publication…");
    client.from("portail_contenu").upsert({ cle: "portail", data: data }).then(function (r) {
      if (r.error) throw r.error;
      return lirePublie();
    }).then(function (ligne) {
      publie = ligne; brouillon = fusion(defaut, publie && publie.data);
      reference = JSON.stringify(C.normaliser(brouillon));
      dessinerPage(); dessinerOutils(); majEtat();
      etat("Publié. Le portail affiche cette version dès maintenant.");
    }).catch(function (e) {
      $("publier").disabled = false;
      etat("La publication a échoué (" + (e && e.message ? e.message : "erreur") + "). Vos modifications sont conservées ici.");
    });
  });
  $("annuler").addEventListener("click", function () {
    if (!confirm("Annuler vos modifications non publiées ?")) return;
    brouillon = JSON.parse(reference);
    dessinerPage(); dessinerOutils(); majEtat();
  });
  window.addEventListener("beforeunload", function (e) { if (session && aPublier()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Aperçu ---------- */
  var cadre = $("apercu-cadre"), minuterie = null;
  function envoyerApercu() {
    if ($("apercu").hidden || !brouillon) return;
    clearTimeout(minuterie);
    minuterie = setTimeout(function () {
      if (cadre.contentWindow) cadre.contentWindow.postMessage({ type: "ei-apercu", contenu: C.normaliser(brouillon) }, location.origin);
    }, 250);
  }
  window.addEventListener("message", function (e) {
    if (e.origin === location.origin && e.source === cadre.contentWindow && e.data && e.data.type === "ei-apercu-pret") envoyerApercu();
  });
  $("apercu-bouton").addEventListener("click", function () {
    var ouvrir = $("apercu").hidden;
    $("apercu").hidden = !ouvrir;
    this.setAttribute("aria-expanded", String(ouvrir));
    this.textContent = ouvrir ? "Fermer l'aperçu" : "Aperçu";
    if (ouvrir) cadre.src = "../index.html?apercu=1&t=" + Date.now();
  });

  /* ---------- Onglet « Page du portail » ---------- */
  function deplacer(liste, i, pas) {
    var j = i + pas;
    if (j < 0 || j >= liste.length) return;
    var x = liste[i]; liste[i] = liste[j]; liste[j] = x;
  }
  function dessinerPage() {
    var p = brouillon.presentation, r = brouillon.reperes, racine = vider($("panneau-page"));

    var paras = h("div");
    function dessinerParas() {
      vider(paras);
      p.paragraphes.forEach(function (t, i) {
        paras.appendChild(h("div", { class: "element" }, [
          champ("Paragraphe " + (i + 1), t, function (v) { p.paragraphes[i] = v; modifier(); }, { multi: true, max: 1200 }),
          h("div", { class: "actions" }, [
            bouton("Monter", "btn-contour btn-mini", function () { deplacer(p.paragraphes, i, -1); dessinerParas(); modifier(); }, { disabled: i === 0 }),
            bouton("Descendre", "btn-contour btn-mini", function () { deplacer(p.paragraphes, i, 1); dessinerParas(); modifier(); }, { disabled: i === p.paragraphes.length - 1 }),
            bouton("Retirer", "btn-danger btn-mini", function () { p.paragraphes.splice(i, 1); dessinerParas(); modifier(); }, { disabled: p.paragraphes.length < 2 })
          ])
        ]));
      });
      paras.appendChild(h("div", { class: "actions" }, [bouton("Ajouter un paragraphe", "btn-contour", function () { p.paragraphes.push(""); dessinerParas(); }, { disabled: p.paragraphes.length >= 6 })]));
    }
    dessinerParas();
    racine.appendChild(h("section", { class: "bloc" }, [
      h("h2", null, ["Présentation", aide("Le bloc en haut du portail : un titre, un texte à gauche et la vidéo à droite.")]),
      champ("Titre", p.titre, function (v) { p.titre = v; modifier(); }, { max: 120 }),
      paras,
      h("div", { class: "grille-2" }, [
        champ("Légende de la vidéo", p.videoLegende, function (v) { p.videoLegende = v; modifier(); }, { max: 200 }),
        champ("Lien de la vidéo", p.videoLien, function (v) { p.videoLien = v.trim(); modifier(); }, {
          placeholder: "https://…", aide: "Une adresse en https:// ouvre la vidéo dans un nouvel onglet. Un fichier .mp4 déposé dans le dépôt (par exemple ./assets/presentation.mp4) est lu dans la page. Laissez vide tant que la vidéo n'est pas prête.",
          valide: function (v) { return !v || C.lienValide(v) ? "" : "Adresse attendue : https://… ou ./dossier/fichier.mp4"; }
        })
      ])
    ]));

    var items = h("div");
    function dessinerItems() {
      vider(items);
      r.items.forEach(function (it, i) {
        items.appendChild(h("div", { class: "element" }, [
          champ("Notion", it.titre, function (v) { it.titre = v; modifier(); }, { max: 80 }),
          champ("Explication", it.texte, function (v) { it.texte = v; modifier(); }, { multi: true, max: 500 }),
          h("div", { class: "actions" }, [
            bouton("Monter", "btn-contour btn-mini", function () { deplacer(r.items, i, -1); dessinerItems(); modifier(); }, { disabled: i === 0 }),
            bouton("Descendre", "btn-contour btn-mini", function () { deplacer(r.items, i, 1); dessinerItems(); modifier(); }, { disabled: i === r.items.length - 1 }),
            bouton("Retirer", "btn-danger btn-mini", function () { r.items.splice(i, 1); dessinerItems(); modifier(); }, { disabled: r.items.length < 2 })
          ])
        ]));
      });
      items.appendChild(h("div", { class: "actions" }, [bouton("Ajouter un repère", "btn-contour", function () { r.items.push({ titre: "", texte: "" }); dessinerItems(); }, { disabled: r.items.length >= 8 })]));
    }
    dessinerItems();
    racine.appendChild(h("section", { class: "bloc" }, [
      h("h2", null, ["Repères pour innover", aide("Les notions expliquées en bas du portail. Huit au maximum.")]),
      champ("Titre de la rubrique", r.titre, function (v) { r.titre = v; modifier(); }, { max: 120 }),
      items
    ]));

    racine.appendChild(h("section", { class: "bloc" }, [
      h("h2", null, ["Pied de page"]),
      champ("Texte", brouillon.pied, function (v) { brouillon.pied = v; modifier(); }, { max: 300 })
    ]));

    racine.appendChild(h("section", { class: "bloc" }, [
      h("h2", null, ["Page d'origine", aide("La page d'origine est celle du dépôt GitHub. Y revenir retire toutes les modifications publiées depuis cet espace ; elles restent dans l'historique.")]),
      h("div", { class: "actions" }, [bouton("Revenir à la page d'origine", "btn-danger", revenirOrigine, { disabled: !publie })])
    ]));
  }
  function revenirOrigine() {
    if (!confirm("Remettre en ligne la page d'origine ? Les modifications publiées depuis cet espace seront retirées (elles restent dans l'historique).")) return;
    client.from("portail_contenu").delete().eq("cle", "portail").then(function (r) {
      if (r.error) { etat("Le retour à la page d'origine a échoué (" + r.error.message + ")."); return; }
      return charger();
    });
  }

  /* ---------- Onglet « Outils » ---------- */
  function logos() {
    var l = {};
    defaut.outils.concat(brouillon.outils).forEach(function (o) { if (C.logoValide(o.logo)) l[o.logo] = 1; });
    l["assets/symbole.svg"] = 1;
    return Object.keys(l).sort().map(function (x) { return [x, x.replace("assets/", "").replace(".svg", "")]; });
  }
  function dessinerOutils() {
    var racine = vider($("panneau-outils")), origine = {};
    defaut.outils.forEach(function (o) { origine[o.id] = 1; });
    racine.appendChild(h("p", { class: "message", text: "Chaque bloc est un carreau du portail. Vous pouvez changer son nom, son sous-titre, son lien et son infobulle, le déplacer, le griser ou le masquer. Rien n'est en ligne avant de cliquer sur « Publier »." }));

    brouillon.outils.forEach(function (o, i) {
      var classes = { affiche: "vert", nouveau: "jaune", "en-cours": "gris", masque: "rouge" };
      var libelles = { affiche: "Affiché", nouveau: "Nouveau", "en-cours": "En cours", masque: "Masqué" };
      racine.appendChild(h("section", { class: "bloc" + (o.etat === "masque" ? " masque" : "") }, [
        h("div", { class: "bloc-tete" }, [
          h("img", { src: "../" + o.logo, alt: "", width: "36", height: "36" }),
          h("h3", { text: o.nom || "Nouvel outil" }),
          h("span", { class: "etiquette " + classes[o.etat], text: libelles[o.etat] }),
          h("div", { class: "pousse" }, [
            bouton("Monter", "btn-contour btn-mini", function () { deplacer(brouillon.outils, i, -1); dessinerOutils(); modifier(); }, { disabled: i === 0 }),
            bouton("Descendre", "btn-contour btn-mini", function () { deplacer(brouillon.outils, i, 1); dessinerOutils(); modifier(); }, { disabled: i === brouillon.outils.length - 1 }),
            origine[o.id] ? null : bouton("Supprimer", "btn-danger btn-mini", function () {
              if (!confirm("Supprimer le carreau « " + (o.nom || "Nouvel outil") + " » ?")) return;
              brouillon.outils.splice(i, 1); dessinerOutils(); modifier();
            })
          ])
        ]),
        h("div", { class: "grille-2" }, [
          champ("Nom", o.nom, function (v) { o.nom = v; if (!origine[o.id]) o.id = C.identifiant(v) || o.id; modifier(); }, { max: 40 }),
          champ("Sous-titre", o.fonction, function (v) { o.fonction = v; modifier(); }, { max: 80 }),
          champ("Lien", o.lien, function (v) { o.lien = v.trim(); modifier(); }, {
            placeholder: "https://… ou ./dossier/", aide: "L'adresse ouverte au clic. Une adresse en https:// s'ouvre dans un nouvel onglet ; un outil du portail s'écrit ./dossier/.",
            valide: function (v) { return !v || C.lienValide(v) ? "" : "Adresse attendue : https://… ou ./dossier/"; }
          }),
          choix("Affichage", ETATS, o.etat, function (v) { o.etat = v; dessinerOutils(); modifier(); }, "Un outil masqué disparaît du portail et du compteur d'outils. Un outil en cours reste visible, grisé et non cliquable."),
          champ("Titre de l'infobulle", o.bulleTitre, function (v) { o.bulleTitre = v; modifier(); }, { max: 80 }),
          choix("Logo", logos(), o.logo, function (v) { o.logo = v; dessinerOutils(); modifier(); }, "Les logos sont des fichiers vectoriels du dossier assets du dépôt. Un nouveau logo doit d'abord y être déposé.")
        ]),
        champ("Texte de l'infobulle", o.bulleTexte, function (v) { o.bulleTexte = v; modifier(); }, { multi: true, max: 600, aide: "L'explication qui apparaît au survol du carreau." }),
        h("label", { class: "case" }, [
          (function () { var c = h("input", { type: "checkbox" }); c.checked = o.verrou; c.addEventListener("change", function () { o.verrou = c.checked; modifier(); }); return c; })(),
          "Afficher le cadenas (accès sur identifiant)"
        ])
      ]));
    });
    racine.appendChild(h("div", { class: "actions" }, [bouton("Ajouter un outil", "btn-contour", function () {
      var n = 1; while (brouillon.outils.some(function (o) { return o.id === "outil-" + n; })) n++;
      brouillon.outils.push({ id: "outil-" + n, nom: "", fonction: "", lien: "", logo: "assets/symbole.svg", bulleTitre: "", bulleTexte: "", etat: "masque", verrou: false });
      dessinerOutils(); modifier();
      var blocs = racine.querySelectorAll(".bloc"); blocs[blocs.length - 1].querySelector("input").focus();
    }, { disabled: brouillon.outils.length >= 24 })]));
  }

  /* ---------- Onglet « Promptpédia » ---------- */
  var prompts = null, filtre = "en_attente";
  /* Thématiques et publics : repris de Promptpédia quand son fichier est en ligne. */
  function paires(liste) {
    return (Array.isArray(liste) ? liste : []).filter(function (t) { return t && typeof t.id === "string"; })
      .map(function (t) { return [t.id, String(t.libelle || t.id)]; });
  }
  function listeThematiques(courante) {
    var l = paires(window.PROMPTPEDIA_THEMATIQUES);
    if (l.length && courante && !l.some(function (t) { return t[0] === courante; })) l.push([courante, courante]);
    return l;
  }
  function listePublics() { var l = paires(window.PROMPTPEDIA_PUBLICS); return l.length ? l : PUBLICS; }
  (function () {
    var s = document.createElement("script");
    s.src = "../promptpedia/thematiques.js";
    s.onload = function () { if (prompts) dessinerPrompts(); };
    s.onerror = function () {};
    document.head.appendChild(s);
  })();
  function chargerPrompts() {
    return client.from("promptpedia_prompts").select("*").order("cree_le", { ascending: false }).then(function (r) {
      prompts = r.error ? null : r.data;
      dessinerPrompts(r.error);
    });
  }
  function dessinerPrompts(erreur) {
    var racine = vider($("panneau-prompts")), badge = $("nb-attente");
    if (!prompts) {
      badge.hidden = true;
      racine.appendChild(h("p", { class: "message", text: erreur && /does not exist|schema cache|PGRST205|42P01/.test((erreur.code || "") + " " + (erreur.message || ""))
        ? "Promptpédia n'est pas encore raccordé à la base : les propositions apparaîtront ici dès sa mise en ligne."
        : "Les propositions n'ont pas pu être chargées" + (erreur ? " (" + erreur.message + ")" : "") + "." }));
      return;
    }
    var nb = {}; STATUTS.forEach(function (s) { nb[s[0]] = 0; });
    var thematiques = {};
    prompts.forEach(function (p) { nb[p.statut] = (nb[p.statut] || 0) + 1; if (p.thematique) thematiques[p.thematique] = 1; });
    badge.hidden = !nb.en_attente; badge.textContent = nb.en_attente;
    badge.setAttribute("aria-label", nb.en_attente + " en attente");

    racine.appendChild(h("datalist", { id: "liste-thematiques" }, Object.keys(thematiques).sort().map(function (t) { return h("option", { value: t }); })));
    racine.appendChild(h("div", { class: "filtres", role: "group", "aria-label": "Filtrer les prompts" }, STATUTS.map(function (s) {
      return bouton(s[1] + " (" + nb[s[0]] + ")", "btn-contour btn-mini", function () { filtre = s[0]; dessinerPrompts(); }, { "aria-pressed": String(filtre === s[0]) });
    })));

    var liste = prompts.filter(function (p) { return p.statut === filtre; });
    if (!liste.length) {
      racine.appendChild(h("p", { class: "vide", text: filtre === "en_attente" ? "Aucune proposition en attente de validation." : "Aucun prompt dans cette liste." }));
      return;
    }
    liste.forEach(function (p) {
      var m = { titre: p.titre || "", thematique: p.thematique || "", prompt: p.prompt || "", contexte: p.contexte || "", public_cible: p.public_cible || "entreprise", motif: p.motif_refus || "" };
      var retour = h("p", { class: "message erreur", role: "alert", hidden: true });
      function champs() {
        return { titre: m.titre.trim(), thematique: m.thematique.trim(), prompt: m.prompt.trim(), contexte: m.contexte.trim() || null, public_cible: m.public_cible };
      }
      function envoyer(maj, supprimer) {
        retour.hidden = true;
        var q = client.from("promptpedia_prompts");
        q = supprimer ? q.delete() : q.update(maj);
        q.eq("id", p.id).select("id").then(function (r) {
          if (r.error || !r.data || !r.data.length) {
            retour.hidden = false;
            retour.textContent = "L'action n'a pas abouti" + (r.error ? " : " + r.error.message : " : droits insuffisants ou prompt déjà supprimé") + ".";
            return;
          }
          return chargerPrompts();
        });
      }
      function traiter(statut) {
        var maj = champs();
        maj.statut = statut; maj.motif_refus = statut === "refuse" ? (m.motif.trim() || null) : null;
        maj.traite_le = new Date().toISOString(); maj.traite_par = session.user.email;
        envoyer(maj);
      }
      var etiq = { en_attente: ["En attente", "jaune"], valide: ["Validé", "vert"], refuse: ["Refusé", "rouge"] }[p.statut] || [p.statut, "gris"];
      racine.appendChild(h("section", { class: "bloc" }, [
        h("div", { class: "bloc-tete" }, [h("h3", { text: p.titre || "Sans titre" }), h("span", { class: "etiquette " + etiq[1], text: etiq[0] })]),
        h("p", { class: "meta", text: "Proposé le " + quand(p.cree_le) + (p.auteur ? " par " + p.auteur : "") + (p.traite_le ? " · traité le " + quand(p.traite_le) + " par " + qui(p.traite_par) : "") }),
        h("div", { class: "grille-3" }, [
          champ("Titre", m.titre, function (v) { m.titre = v; }, { max: 120 }),
          listeThematiques().length
            ? choix("Thématique", listeThematiques(m.thematique), m.thematique, function (v) { m.thematique = v; })
            : champ("Thématique", m.thematique, function (v) { m.thematique = v; }, { max: 60, list: "liste-thematiques", aide: "L'identifiant court de la thématique, tel qu'il est utilisé dans Promptpédia. Les thématiques déjà utilisées sont proposées." }),
          choix("Public", listePublics(), m.public_cible, function (v) { m.public_cible = v; })
        ]),
        champ("Prompt", m.prompt, function (v) { m.prompt = v; }, { multi: true, long: true, max: 6000 }),
        champ("Quand l'utiliser", m.contexte, function (v) { m.contexte = v; }, { multi: true, max: 500 }),
        p.statut === "valide" ? null : champ("Motif du refus (facultatif)", m.motif, function (v) { m.motif = v; }, { max: 300, aide: "Renseigné seulement si vous refusez la proposition. Il n'est pas affiché au public." }),
        retour,
        h("div", { class: "actions" }, [
          p.statut === "valide" ? bouton("Enregistrer les corrections", "btn-principal", function () { envoyer(champs()); })
            : bouton("Valider et publier", "btn-principal", function () { traiter("valide"); }),
          p.statut === "refuse" ? null : bouton(p.statut === "valide" ? "Retirer de Promptpédia" : "Refuser", "btn-contour", function () { traiter("refuse"); }),
          bouton("Supprimer", "btn-danger", function () {
            if (confirm("Supprimer définitivement « " + (p.titre || "ce prompt") + " » ? Cette action ne peut pas être annulée.")) envoyer(null, true);
          })
        ])
      ]));
    });
  }

  /* ---------- Onglet « Historique » ---------- */
  function dessinerHistorique() {
    var racine = vider($("panneau-historique"));
    racine.appendChild(h("p", { class: "vide", text: "Chargement…" }));
    client.from("portail_contenu_historique").select("id,data,updated_at,updated_by").order("id", { ascending: false }).limit(30).then(function (r) {
      vider(racine);
      if (r.error) { racine.appendChild(h("p", { class: "message erreur", text: "L'historique n'a pas pu être chargé (" + r.error.message + ")." })); return; }
      if (!r.data.length) { racine.appendChild(h("p", { class: "vide", text: "Aucune version antérieure pour le moment. Chaque publication archive la version qu'elle remplace (30 dernières)." })); return; }
      racine.appendChild(h("section", { class: "bloc" }, [
        h("h2", null, ["Versions antérieures", aide("Chaque publication archive la version qu'elle remplace. Restaurer une version la recharge comme brouillon : elle n'est en ligne qu'après « Publier ».")]),
        h("ul", { class: "versions" }, r.data.map(function (v) {
          return h("li", null, [
            h("span", { class: "quand", text: quand(v.updated_at) }), h("span", { class: "doux", text: "par " + qui(v.updated_by) }),
            bouton("Restaurer comme brouillon", "btn-contour btn-mini", function () {
              brouillon = fusion(defaut, v.data);
              dessinerPage(); dessinerOutils(); majEtat(); ouvrirOnglet("page");
            })
          ]);
        }))
      ]));
    });
  }

  /* ---------- Onglets ---------- */
  var ONGLETS = ["page", "outils", "prompts", "historique"];
  function ouvrirOnglet(nom) {
    ONGLETS.forEach(function (o) {
      var actif = o === nom, b = $("onglet-" + o);
      b.setAttribute("aria-selected", String(actif)); b.tabIndex = actif ? 0 : -1;
      $("panneau-" + o).hidden = !actif;
    });
    var contenu = nom === "page" || nom === "outils";
    $("barre").hidden = !contenu;
    if (!contenu) $("apercu").hidden = true, $("apercu-bouton").textContent = "Aperçu", $("apercu-bouton").setAttribute("aria-expanded", "false");
    if (nom === "historique") dessinerHistorique();
    if (nom === "prompts" && session) chargerPrompts();
  }
  ONGLETS.forEach(function (o, i) {
    var b = $("onglet-" + o);
    b.addEventListener("click", function () { ouvrirOnglet(o); });
    b.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var suivant = ONGLETS[(i + (e.key === "ArrowRight" ? 1 : ONGLETS.length - 1)) % ONGLETS.length];
      ouvrirOnglet(suivant); $("onglet-" + suivant).focus();
    });
  });

  /* ---------- Démarrage ---------- */
  client.auth.getSession().then(function (r) {
    if (r.data && r.data.session) return entrer(r.data.session);
    montrerConnexion("");
  }).catch(function () { montrerConnexion(""); });
})();
