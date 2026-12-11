import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PILIERS = ['langages', 'craft', 'patterns', 'methodologies'];
const IMPACTS = ['faible', 'moyen', 'fort'];
const RELATIONS = ['voir-aussi', 'complete', 'evite', 'depend-de'];

const errors = [];
const allCardIds = new Set();
const relationTargets = [];

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

const index = await readJson(join(root, 'data/index.json'));

if (!Array.isArray(index.langages) || index.langages.length === 0) {
  errors.push('index.json : "langages" doit être un tableau non vide');
}

const files = (await readdir(join(root, 'data/languages'))).filter((f) => f.endsWith('.json'));
const fileIds = new Set(files.map((f) => f.replace(/\.json$/, '')));

for (const entry of index.langages) {
  if (!fileIds.has(entry.id)) errors.push(`index: aucun fichier data/languages/${entry.id}.json`);
}
for (const f of fileIds) {
  if (!index.langages.some((l) => l.id === f.replace(/\.json$/, ''))) {
    errors.push(`fichier data/languages/${f} absent de index.json`);
  }
}

for (const file of files) {
  const id = file.replace(/\.json$/, '');
  const lang = await readJson(join(root, 'data/languages', file));
  if (lang.id !== id) errors.push(`${file}: id "${lang.id}" != nom de fichier "${id}"`);
  for (const champ of ['nom', 'rang', 'paradigmes', 'typage', 'ecosysteme', 'cards']) {
    if (lang[champ] === undefined) errors.push(`${file}: champ manquant "${champ}"`);
  }
  if (!Array.isArray(lang.cards) || lang.cards.length === 0) {
    errors.push(`${file}: "cards" doit être un tableau non vide`);
    continue;
  }
  for (const card of lang.cards) {
    for (const champ of ['id', 'titre', 'pilier', 'resume', 'contenu', 'impact_tokens', 'levier_automatisation', 'ressources_reutilisables']) {
      if (card[champ] === undefined) errors.push(`${file}: fiche "${card.id || '?'}" champ manquant "${champ}"`);
    }
    if (allCardIds.has(card.id)) errors.push(`${file}: id de fiche en double "${card.id}"`);
    allCardIds.add(card.id);
    if (!PILIERS.includes(card.pilier)) errors.push(`${file}/${card.id}: pilier invalide "${card.pilier}"`);
    if (!IMPACTS.includes(card.impact_tokens)) errors.push(`${file}/${card.id}: impact_tokens invalide "${card.impact_tokens}"`);
    if (!Array.isArray(card.ressources_reutilisables)) errors.push(`${file}/${card.id}: ressources_reutilisables doit être un tableau`);
    for (const rel of card.relations || []) {
      if (!RELATIONS.includes(rel.type)) errors.push(`${file}/${card.id}: type de relation invalide "${rel.type}"`);
      relationTargets.push({ from: card.id, to: rel.cible });
    }
  }
}

for (const rel of relationTargets) {
  if (!allCardIds.has(rel.to)) errors.push(`relation ${rel.from} -> ${rel.to}: cible inconnue`);
}

if (errors.length > 0) {
  console.error(`❌ ${errors.length} erreur(s) de validation :`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log(`✅ Validation OK — ${index.langages.length} langages, ${allCardIds.size} fiches, ${relationTargets.length} relations.`);
