/* Portail : contenu publié depuis l'espace admin, puis compteurs du bandeau. */
(function () {
  "use strict";
  var NOMS = { portail: "Portail", sismo: "Sismo", "ei-studio": "EI Studio", eureka: "Eurêka", certinno: "CertInno", horizon: "Horizon" };
  NOMS.promptpedia = "Promptpédia";
  var CLE_CACHE = "ei-portail-contenu";
  var cfg = window.EI_PRESENCE || {};
  var Contenu = window.EIContenu;

  function compterOutils() {
    document.getElementById("nb-outils").textContent =
      document.querySelectorAll(".outils > .outil:not(.outil-en-cours)").length;
  }
  compterOutils();

  /* Aperçu depuis l'espace admin : la page reçoit le brouillon et n'interroge pas la base. */
  var apercu = /[?&]apercu=1/.test(location.search) && window.parent !== window;
  if (apercu && Contenu) {
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data || e.data.type !== "ei-apercu") return;
      Contenu.appliquer(document, e.data.contenu);
    });
    window.parent.postMessage({ type: "ei-apercu-pret" }, location.origin);
    return;
  }

  /* Contenu publié : la dernière version connue s'affiche tout de suite, puis la base fait foi. */
  if (Contenu && cfg.supabaseUrl && cfg.supabaseKey) {
    var cache = null;
    try { cache = JSON.parse(localStorage.getItem(CLE_CACHE) || "null"); } catch (e) { cache = null; }
    if (cache && cache.data) { try { Contenu.appliquer(document, cache.data); } catch (e) { cache = null; } }
    Contenu.lirePublie(cfg).then(function (ligne) {
      if (!ligne) {
        if (cache) { try { localStorage.removeItem(CLE_CACHE); } catch (e) {} location.reload(); }
        return;
      }
      if (cache && cache.updated_at === ligne.updated_at) return;
      Contenu.appliquer(document, ligne.data);
      try { localStorage.setItem(CLE_CACHE, JSON.stringify(ligne)); } catch (e) {}
    }).catch(function () { /* base injoignable : la page d'origine reste affichée */ });
  }

  var valeur = document.getElementById("nb-utilisateurs");
  var detail = document.getElementById("detail-utilisateurs");
  var pastille = document.getElementById("pastille-utilisateurs");

  function afficher(r) {
    valeur.textContent = r.total;
    pastille.classList.add("en-ligne");
    var lignes = Object.keys(r.parOutil).sort().map(function (o) {
      return (NOMS[o] || o) + " : " + r.parOutil[o];
    });
    detail.textContent = "Personnes connectées en ce moment, sur le portail et sur l'ensemble des outils. " + lignes.join(" · ");
  }

  if (window.EIPresence) {
    window.EIPresence.rejoindre("portail", afficher).catch(function () {
      valeur.textContent = "–";
    });
  }
})();
