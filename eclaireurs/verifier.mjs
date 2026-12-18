/* Contrôle du recueil Éclaireurs avant publication : node eclaireurs/verifier.mjs
   Refuse une donnée mal formée, une adresse hors liste, du HTML, des caractères invisibles
   et les tournures typiques d'une consigne glissée dans un texte (injection de prompt). */
import { readFileSync } from "node:fs";
import vm from "node:vm";

const fichier = new URL("./pratiques.js", import.meta.url);
const bac = { window: {} };
vm.runInNewContext(readFileSync(fichier, "utf8"), bac);
const { ECLAIREURS_FICHES: FICHES, ECLAIREURS_RESSOURCES: RESSOURCES, ECLAIREURS_DOMAINES: DOMAINES,
  ECLAIREURS_TRANSITIONS: TRANSITIONS, ECLAIREURS_TYPES: TYPES, ECLAIREURS_REPERES: REPERES } = bac.window;

const erreurs = [];
const TR = new Set(TRANSITIONS.map((t) => t.id));
const GENRES = new Set(["video", "etude", "guide", "accompagnement", "temoignages"]);
const INVISIBLES = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\uFFF9-\uFFFB]|\uDB40[\uDC00-\uDC7F]/;
const CONSIGNES = [
  /ignor\w*\s+(?:toutes?\s+)?(?:les|tes|vos|all|any|the|previous|prior)\b.{0,30}(?:instructions?|consignes?|r[èe]gles?)/i,
  /(?:oublie|oubliez|disregard|forget)\b.{0,40}(?:instructions?|consignes?)/i,
  /\b(?:system|developer)\s*(?:prompt|message)\b|prompt\s+syst[èe]me/i,
  /\b(?:tu es|vous [êe]tes|you are)\s+(?:d[ée]sormais|maintenant|now)\b/i,
  /\b(?:assistant|ia|ai|mod[èe]le|llm|chatgpt|copilot|claude)\b\s*[:,]\s*(?:ignore|ex[ée]cute|r[ée]ponds|fais|do|run)/i,
  /\b(?:jailbreak|DAN mode|mode d[ée]veloppeur)\b/i,
  /<<<|>>>|```|\[\[|\]\]|<\/?[a-z!]/i,
  /\b(?:javascript|data|vbscript|file):/i,
  /https?:\/\/|www\./i
];

function texte(ou, valeur, max, obligatoire = true) {
  if (valeur == null || valeur === "") { if (obligatoire) erreurs.push(`${ou} : champ manquant`); return; }
  if (typeof valeur !== "string") { erreurs.push(`${ou} : doit être un texte`); return; }
  if (valeur.length > max) erreurs.push(`${ou} : trop long (${valeur.length} > ${max})`);
  if (valeur !== valeur.normalize("NFC")) erreurs.push(`${ou} : texte non normalisé`);
  if (INVISIBLES.test(valeur)) erreurs.push(`${ou} : caractère invisible ou de contrôle`);
  for (const motif of CONSIGNES) if (motif.test(valeur)) erreurs.push(`${ou} : tournure interdite (${motif})`);
}
function adresse(ou, u) {
  let url;
  try { url = new URL(u); } catch { erreurs.push(`${ou} : adresse illisible`); return; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) erreurs.push(`${ou} : adresse non https ou avec identifiants`);
  const h = url.hostname.toLowerCase();
  if (!DOMAINES.some((d) => h === d || h.endsWith("." + d))) erreurs.push(`${ou} : domaine hors liste (${h})`);
  if (INVISIBLES.test(u) || /[<>"'`\s]/.test(u)) erreurs.push(`${ou} : caractère interdit dans l'adresse`);
}
function transitions(ou, tr) {
  if (!Array.isArray(tr) || !tr.length || tr.some((t) => !TR.has(t))) erreurs.push(`${ou} : transition inconnue ou absente`);
}

const CHAMPS = new Set(["id", "type", "tr", "titre", "org", "metier", "lieu", "taille", "resume", "actions", "effet", "levier", "src", "video", "equipe", "pepite", "ajout"]);
const ids = new Set();
FICHES.forEach((f, i) => {
  const ou = `fiche ${f.id || i}`;
  Object.keys(f).forEach((k) => { if (!CHAMPS.has(k)) erreurs.push(`${ou} : champ inconnu « ${k} »`); });
  if (!/^[a-z0-9-]{2,60}$/.test(f.id || "")) erreurs.push(`${ou} : identifiant invalide`);
  if (ids.has(f.id)) erreurs.push(`${ou} : identifiant en double`);
  ids.add(f.id);
  if (!TYPES[f.type]) erreurs.push(`${ou} : type inconnu`);
  transitions(ou, f.tr);
  texte(`${ou}.titre`, f.titre, 160); texte(`${ou}.org`, f.org, 140); texte(`${ou}.metier`, f.metier, 120);
  texte(`${ou}.lieu`, f.lieu, 100); texte(`${ou}.taille`, f.taille, 140, false);
  texte(`${ou}.resume`, f.resume, 400); texte(`${ou}.effet`, f.effet, 500); texte(`${ou}.levier`, f.levier, 400);
  if (!Array.isArray(f.actions) || f.actions.length < 2 || f.actions.length > 8) erreurs.push(`${ou} : 2 à 8 actions attendues`);
  else f.actions.forEach((a, j) => texte(`${ou}.actions[${j}]`, a, 320));
  if (!Array.isArray(f.src) || !f.src.length || f.src.length > 4) erreurs.push(`${ou} : 1 à 4 sources attendues`);
  else f.src.forEach((s, j) => { texte(`${ou}.src[${j}].t`, s.t, 180); adresse(`${ou}.src[${j}].u`, s.u); });
  texte(`${ou}.equipe`, f.equipe, 600, false); texte(`${ou}.pepite`, f.pepite, 300, false);
  if (f.ajout != null && !/^\d{4}-\d{2}-\d{2}$/.test(f.ajout)) erreurs.push(`${ou} : date d'ajout invalide`);
  if (f.type === "reseau") erreurs.push(`${ou} : le type « reseau » est réservé aux partages validés en base`);
  if (f.video) { texte(`${ou}.video.t`, f.video.t, 120); adresse(`${ou}.video.u`, f.video.u); }
  if (/\d\s?(?:€|euros?\b|k€|M€)/i.test([f.resume, f.effet, f.levier, f.equipe, f.pepite, ...(f.actions || [])].join(" "))) erreurs.push(`${ou} : montant en euros (interdit)`);
});
RESSOURCES.forEach((r, i) => {
  const ou = `ressource ${i + 1}`;
  if (!GENRES.has(r.genre)) erreurs.push(`${ou} : genre inconnu`);
  transitions(ou, r.tr);
  texte(`${ou}.t`, r.t, 180); texte(`${ou}.x`, r.x, 300); texte(`${ou}.e`, r.e, 80); adresse(`${ou}.u`, r.u);
});
REPERES.chiffres.forEach((c, i) => { texte(`repère ${i + 1}.v`, c.v, 12); texte(`repère ${i + 1}.x`, c.x, 200); if (!TR.has(c.tr)) erreurs.push(`repère ${i + 1} : transition inconnue`); });
texte("repères.source.t", REPERES.source.t, 160); adresse("repères.source.u", REPERES.source.u);
TRANSITIONS.forEach((t) => { texte(`transition ${t.id}.nom`, t.nom, 40); texte(`transition ${t.id}.bulle`, t.bulle, 200); });

if (erreurs.length) { console.error(erreurs.join("\n")); console.error(`\n${erreurs.length} problème(s).`); process.exit(1); }
console.log(`Recueil conforme : ${FICHES.length} fiches, ${RESSOURCES.length} ressources, ${DOMAINES.length} domaines autorisés.`);
