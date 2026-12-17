/* Présence partagée Études & Innovation.
   Chaque outil appelle EIPresence.rejoindre("nom-outil", rappel) ; le rappel reçoit
   { total, parOutil: { portail: 2, sismo: 1, ... } } à chaque changement.
   Aucune donnée n'est conservée : un identifiant aléatoire par onglet, oublié à la fermeture. */
(function () {
  "use strict";
  var BUNDLE = "supabase-2.120.1.js";

  function charger(src) {
    return new Promise(function (ok, ko) {
      if (window.supabase && window.supabase.createClient) return ok();
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    });
  }

  function idAleatoire() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return String(Date.now()) + Math.random().toString(16).slice(2);
  }

  window.EIPresence = {
    rejoindre: function (outil, rappel, options) {
      var cfg = Object.assign({}, window.EI_PRESENCE || {}, options || {});
      if (!cfg.supabaseUrl || !cfg.supabaseKey) return Promise.resolve(null);
      var src = cfg.bundle || ((cfg.cheminVendor || "assets/vendor/") + BUNDLE);
      return charger(src).then(function () {
        var client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        });
        var canal = client.channel(cfg.canal || "etudes-innovation-presence", {
          config: { presence: { key: idAleatoire() } }
        });
        canal.on("presence", { event: "sync" }, function () {
          var etat = canal.presenceState();
          var parOutil = {}, total = 0;
          Object.keys(etat).forEach(function (cle) {
            total++;
            var o = (etat[cle][0] && etat[cle][0].outil) || "autre";
            parOutil[o] = (parOutil[o] || 0) + 1;
          });
          rappel({ total: total, parOutil: parOutil });
        });
        canal.subscribe(function (statut) {
          if (statut === "SUBSCRIBED") canal.track({ outil: outil });
        });
        return canal;
      });
    }
  };
})();
