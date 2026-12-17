/* Mode admin commun au portail et à ses outils.
   Pas de page d'administration à part : une fois connecté (comptes EI Studio, membres de l'équipe),
   l'admin voit les mêmes pages que tout le monde, avec une barre en haut et, selon la page,
   des éléments supplémentaires que chaque outil ajoute lui-même.
   Usage : EIAdmin.surSession(function (session, client) { ... }) ; EIAdmin.action("Libellé", fonction). */
(function () {
  "use strict";
  var script = document.currentScript;
  var RACINE = script && script.src ? script.src.replace(/assets\/admin\.js.*$/, "") : "";
  var CLE = "ei-portail-admin";
  var cfg = window.EI_PRESENCE || {};
  var client = null, session = null, pret = false, ecouteurs = [];
  var barre = null, zoneActions = null, zoneMessage = null, stylePret = null, clientPret = null;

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
  function qui() { return session && session.user && session.user.email ? session.user.email.split("@")[0] : ""; }

  function style() {
    if (!stylePret) stylePret = new Promise(function (ok) {
      var l = h("link", { rel: "stylesheet", href: RACINE + "assets/admin.css?v=1" });
      l.onload = ok; l.onerror = ok;
      document.head.appendChild(l);
    });
    return stylePret;
  }
  function obtenirClient() {
    if (!clientPret) clientPret = new Promise(function (ok, ko) {
      if (!cfg.supabaseUrl || !cfg.supabaseKey) return ko(new Error("service non raccordé"));
      function creer() {
        client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
          auth: { storageKey: CLE, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
        });
        ok(client);
      }
      if (window.supabase && window.supabase.createClient) return creer();
      var s = h("script", { src: RACINE + "assets/vendor/supabase-2.120.1.js" });
      s.onload = creer; s.onerror = function () { ko(new Error("chargement impossible")); };
      document.head.appendChild(s);
    });
    return clientPret;
  }
  function estMembre() {
    return client.rpc("is_member").then(function (r) {
      if (!r.error) return r.data === true;
      return client.from("members").select("email", { count: "exact", head: true }).then(function (m) { return !m.error && m.count > 0; });
    });
  }
  function prevenir() {
    pret = true;
    ecouteurs.forEach(function (f) { try { f(session, client); } catch (e) { /* un outil en erreur ne bloque pas les autres */ } });
  }

  /* ---------- Barre admin ---------- */
  function montrerBarre() {
    if (barre) return;
    zoneActions = h("div", { class: "ea-actions" });
    zoneMessage = h("p", { class: "ea-message", role: "status" });
    var surPortail = !!document.getElementById("acces-admin");
    barre = h("div", { class: "ea-barre", role: "region", "aria-label": "Mode administration" }, [
      h("p", { class: "ea-mode" }, [h("span", { class: "ea-pastille", "aria-hidden": "true" }), "Mode admin", h("span", { class: "ea-qui", text: qui() })]),
      zoneActions, zoneMessage,
      h("div", { class: "ea-fin" }, [
        surPortail ? null : h("a", { class: "ea-btn ea-btn-clair", href: RACINE, text: "Portail" }),
        h("button", { type: "button", class: "ea-btn ea-btn-clair", text: "Se déconnecter", onclick: deconnecter })
      ])
    ]);
    document.body.insertBefore(barre, document.body.firstChild);
    document.body.classList.add("ea-admin");
  }
  function action(libelle, fonction, opt) {
    opt = opt || {};
    var b = h("button", { type: "button", class: "ea-btn " + (opt.principal ? "ea-btn-jaune" : "ea-btn-clair"), text: libelle, onclick: fonction });
    if (zoneActions) zoneActions.appendChild(b);
    return b;
  }
  function viderActions() { if (zoneActions) while (zoneActions.firstChild) zoneActions.removeChild(zoneActions.firstChild); }
  function message(texte, erreur) {
    if (!zoneMessage) return;
    zoneMessage.textContent = texte || "";
    zoneMessage.classList.toggle("ea-erreur", !!erreur);
  }

  /* ---------- Fenêtres ---------- */
  function fenetre(titre) {
    var corps = h("div", { class: "ea-fenetre-corps" }), pied = h("div", { class: "ea-fenetre-pied" });
    var d = h("dialog", { class: "ea-fenetre" }, [
      h("div", { class: "ea-fenetre-tete" }, [
        h("h2", { text: titre }),
        h("button", { type: "button", class: "ea-fermer", "aria-label": "Fermer", text: "×", onclick: function () { d.close(); } })
      ]), corps, pied
    ]);
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d);
    return { dialog: d, corps: corps, pied: pied, ouvrir: function () { style().then(function () { d.showModal(); }); } };
  }
  function champ(libelle, saisie, note) {
    return h("label", { class: "ea-champ" }, [h("span", { class: "ea-champ-lib", text: libelle }), saisie, note ? h("span", { class: "ea-champ-note", text: note }) : null]);
  }

  /* ---------- Connexion ---------- */
  function ouvrirConnexion() {
    var f = fenetre("Connexion administrateur");
    var id = h("input", { type: "text", autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: true });
    var mdp = h("input", { type: "password", autocomplete: "current-password", required: true });
    var erreur = h("p", { class: "ea-alerte", role: "alert", hidden: true });
    var bouton = h("button", { type: "submit", class: "ea-btn ea-btn-jaune", text: "Se connecter" });
    function refuser(texte) { erreur.hidden = false; erreur.textContent = texte; bouton.disabled = false; bouton.textContent = "Se connecter"; }
    var form = h("form", { novalidate: true }, [
      h("p", { class: "ea-doux", text: "Réservée à l'équipe Études & Innovation. Utilisez votre identifiant EI Studio. Une fois connecté, vous modifiez le portail et ses outils directement dans leurs pages." }),
      champ("Identifiant", id), champ("Mot de passe", mdp), erreur,
      h("div", { class: "ea-fenetre-actions" }, [h("button", { type: "button", class: "ea-btn ea-btn-contour", text: "Annuler", onclick: function () { f.dialog.close(); } }), bouton])
    ]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ident = id.value.trim().toLowerCase(), secret = mdp.value;
      if (!ident || !secret) return refuser("Renseignez votre identifiant et votre mot de passe.");
      erreur.hidden = true; bouton.disabled = true; bouton.textContent = "Connexion…";
      obtenirClient().then(function () {
        var domaine = new URL(cfg.supabaseUrl).host;
        return client.auth.signInWithPassword({ email: ident.indexOf("@") > 0 ? ident : ident + "@" + domaine, password: secret });
      }).then(function (r) {
        mdp.value = "";
        if (r.error || !r.data.session) return refuser("Identifiant ou mot de passe incorrect.");
        return estMembre().then(function (ok) {
          if (!ok) return client.auth.signOut().then(function () { refuser("Ce compte ne fait pas partie de l'équipe Études & Innovation."); });
          session = r.data.session;
          f.dialog.close();
          return style().then(function () { montrerBarre(); prevenir(); });
        });
      }).catch(function () { refuser("La connexion a échoué. Vérifiez votre accès à Internet, puis réessayez."); });
    });
    f.corps.appendChild(form);
    f.pied.remove();
    f.ouvrir();
    style().then(function () { id.focus(); });
  }
  function deconnecter() {
    var fin = function () { location.reload(); };
    if (!client) return fin();
    client.auth.signOut().then(fin, fin);
  }

  /* ---------- Démarrage : reprise d'une session ouverte sur une autre page ---------- */
  function demarrer() {
    var memo = null;
    try { memo = localStorage.getItem(CLE); } catch (e) { memo = null; }
    if (!memo) return prevenir();
    obtenirClient().then(function () { return client.auth.getSession(); }).then(function (r) {
      if (!r.data || !r.data.session) return prevenir();
      return estMembre().then(function (ok) {
        if (!ok) return client.auth.signOut().then(prevenir);
        session = r.data.session;
        return style().then(function () { montrerBarre(); prevenir(); });
      });
    }).catch(prevenir);
  }

  window.EIAdmin = {
    surSession: function (f) { ecouteurs.push(f); if (pret) f(session, client); },
    ouvrirConnexion: ouvrirConnexion, deconnecter: deconnecter,
    action: action, viderActions: viderActions, message: message,
    fenetre: fenetre, champ: champ, h: h, qui: qui, racine: RACINE,
    email: function () { return session && session.user ? session.user.email : null; }
  };
  demarrer();
})();
