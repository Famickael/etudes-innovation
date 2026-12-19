/* Agenda : formulaire « Je propose un événement ». La proposition part dans la table agenda_propositions
   (dépôt anonyme, sans lecture possible) ; l'équipe la reçoit en mode administrateur (agenda/admin.js). */
(function () {
  "use strict";
  var cfg = window.EI_PRESENCE || {}, bouton = document.getElementById("proposer-evenement"), fenetre = document.getElementById("fenetre-evenement");
  if (!bouton || !fenetre || !fenetre.showModal) return;
  var form = fenetre.querySelector("form"), retour = document.getElementById("pe-retour"), envoyer = document.getElementById("pe-envoyer");
  var merci = document.getElementById("pe-merci"), CLE = "ei-portail-visiteur";
  function navigateur() {
    var id = null;
    try { id = localStorage.getItem(CLE); } catch (e) {}
    if (!/^[0-9a-f-]{36}$/.test(id || "")) {
      if (window.crypto && crypto.randomUUID) id = crypto.randomUUID();
      else {
        var o = crypto.getRandomValues(new Uint8Array(16)), s = "";
        o[6] = (o[6] & 15) | 64; o[8] = (o[8] & 63) | 128;
        for (var i = 0; i < 16; i++) { s += (o[i] < 16 ? "0" : "") + o[i].toString(16); if (i === 3 || i === 5 || i === 7 || i === 9) s += "-"; }
        id = s;
      }
      try { localStorage.setItem(CLE, id); } catch (e) {}
    }
    return id;
  }
  function v(nom) { return (form.elements[nom].value || "").replace(/\s+/g, " ").trim(); }
  function dire(texte) { retour.textContent = texte; retour.hidden = !texte; }
  function quitter() { if (window.Fenetre) Fenetre.fermer(fenetre, function () { fenetre.close(); }); else fenetre.close(); }
  bouton.addEventListener("click", function () {
    form.hidden = false; merci.hidden = true; dire("");
    fenetre.showModal();
    if (window.Fenetre) Fenetre.ouvrir(fenetre, bouton);
  });
  [].forEach.call(fenetre.querySelectorAll("[data-fermer]"), function (b) { b.addEventListener("click", quitter); });
  fenetre.addEventListener("click", function (e) { if (e.target === fenetre) quitter(); });
  fenetre.addEventListener("close", function () { if (window.Fenetre) Fenetre.liberer(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var c = { titre: v("titre"), jour: v("jour"), format: v("format"), lieu: v("lieu") || null, description: v("description"), fonction: v("fonction") || null, prenom: v("prenom") || null };
    if (c.titre.length < 3) return dire("Indiquez le titre de l'événement (3 caractères au moins).");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.jour)) return dire("Indiquez la date de l'événement.");
    if (c.description.length < 10) return dire("Décrivez l'événement en quelques mots (10 caractères au moins).");
    if ([c.titre, c.lieu, c.description, c.fonction, c.prenom].some(function (x) { return x && /[<>]/.test(x); })) return dire("Les chevrons (< ou >) ne sont pas acceptés : seul du texte simple est transmis.");
    if (!cfg.supabaseUrl || !cfg.supabaseKey) return dire("Le service n'est pas disponible pour le moment.");
    c.navigateur = navigateur();
    envoyer.disabled = true; dire("");
    fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/agenda_propositions", {
      method: "POST", cache: "no-store",
      headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(c)
    }).then(function (r) {
      if (r.ok) { form.reset(); form.hidden = true; merci.hidden = false; return; }
      return r.json().catch(function () { return {}; }).then(function (j) {
        dire(j && j.code === "P0001" && j.message ? j.message : "La proposition n'a pas pu être envoyée. Merci de réessayer plus tard.");
      });
    }).catch(function () { dire("La proposition n'a pas pu être envoyée. Vérifiez votre connexion, puis réessayez."); })
      .then(function () { envoyer.disabled = false; });
  });
})();
