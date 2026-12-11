import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const FICHES_DIR = join(ROOT, 'fiches');

const PILIERS = ['langages', 'craft', 'design-patterns', 'methodologies'];
const TYPES_FICHE = ['concept', 'pattern', 'anti-pattern', 'critere-decision', 'trade-off', 'ressource', 'template', 'codemod'];
const RELATION_TYPES = ['complete', 'contredit', 'exemple-de', 'prerequis', 'inspire', 'voir-aussi'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseValue(raw) {
  const v = raw.trim();
  if (v === '[]') return [];
  if (v === '{}') return {};
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}

function parseYamlSubset(text) {
  const lines = text.split('\n').map((l) => l.replace(/\s+$/, ''));
  let pos = 0;
  const indentOf = (line) => line.match(/^ */)[0].length;
  function peek() {
    while (pos < lines.length && (lines[pos].trim() === '' || lines[pos].trim().startsWith('#'))) pos++;
    return pos < lines.length ? lines[pos] : null;
  }
  function parseNode(minIndent) {
    const line = peek();
    if (line === null) return null;
    const ind = indentOf(line);
    if (ind < minIndent) return null;
    const t = line.trim();
    if (t === '-' || t.startsWith('- ')) {
      const arr = [];
      while (true) {
        const l = peek();
        if (l === null) break;
        const li = indentOf(l);
        const lt = l.trim();
        if (li !== ind || !(lt === '-' || lt.startsWith('- '))) break;
        const rest = lt === '-' ? '' : lt.slice(2);
        if (rest === '') {
          pos++;
          arr.push(parseNode(ind + 1));
        } else if (/^[A-Za-z0-9_-]+:/.test(rest)) {
          lines[pos] = ' '.repeat(ind + 2) + rest;
          arr.push(parseNode(ind + 2));
        } else {
          pos++;
          arr.push(parseValue(rest));
        }
      }
      return arr;
    }
    const obj = {};
    while (true) {
      const l = peek();
      if (l === null) break;
      const li = indentOf(l);
      const lt = l.trim();
      if (li < ind) break;
      if (li > ind) throw new Error(`indentation inattendue: "${l}"`);
      if (lt === '-' || lt.startsWith('- ')) break;
      const m = lt.match(/^([A-Za-z0-9_-]+):(.*)$/);
      if (!m) throw new Error(`ligne non parsable: "${l}"`);
      const key = m[1];
      const rawVal = m[2];
      pos++;
      if (rawVal.trim() === '') {
        obj[key] = parseNode(ind + 1);
      } else if (/^[>|][+-]?$/.test(rawVal.trim())) {
        const sep = rawVal.trim()[0] === '>' ? ' ' : '\n';
        const parts = [];
        while (pos < lines.length && lines[pos].trim() !== '' && indentOf(lines[pos]) > ind) {
          parts.push(lines[pos].trim());
          pos++;
        }
        obj[key] = parts.join(sep);
      } else {
        obj[key] = parseValue(rawVal);
      }
    }
    return obj;
  }
  return parseNode(0);
}

function extractFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return null;
  return m[1];
}

function listFicheFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...listFicheFiles(full));
    else if (entry.endsWith('.md')) out.push(full);
  }
  return out;
}

const ALLOWED_KEYS = new Set(['id', 'titre', 'pilier', 'type_fiche', 'resume', 'relations', 'tags', 'frugalite', 'statut', 'sources', 'created', 'updated']);
const REQUIRED_KEYS = ['id', 'titre', 'pilier', 'type_fiche', 'resume', 'relations', 'tags', 'frugalite', 'statut', 'created'];

function validateFiche(fm, file, errors) {
  const where = relative(ROOT, file);
  if (fm === null || typeof fm !== 'object' || Array.isArray(fm)) {
    errors.push(`${where}: frontmatter YAML absent ou invalide`);
    return;
  }
  for (const k of REQUIRED_KEYS) if (!(k in fm)) errors.push(`${where}: champ obligatoire manquant "${k}"`);
  for (const k of Object.keys(fm)) if (!ALLOWED_KEYS.has(k)) errors.push(`${where}: champ non autorisé "${k}"`);
  if (typeof fm.id !== 'string' || !SLUG.test(fm.id)) errors.push(`${where}: "id" doit être un slug kebab-case`);
  else if (basename(file, '.md') !== fm.id) errors.push(`${where}: le nom de fichier doit être "${fm.id}.md"`);
  if (typeof fm.titre !== 'string' || fm.titre.length < 3 || fm.titre.length > 120) errors.push(`${where}: "titre" doit faire 3 à 120 caractères`);
  if (!PILIERS.includes(fm.pilier)) errors.push(`${where}: "pilier" invalide (${PILIERS.join(', ')})`);
  if (!TYPES_FICHE.includes(fm.type_fiche)) errors.push(`${where}: "type_fiche" invalide (${TYPES_FICHE.join(', ')})`);
  if (typeof fm.resume !== 'string' || fm.resume.length < 20 || fm.resume.length > 300) errors.push(`${where}: "resume" doit faire 20 à 300 caractères`);
  if (!Array.isArray(fm.relations)) errors.push(`${where}: "relations" doit être une liste`);
  else for (const [i, r] of fm.relations.entries()) {
    if (r === null || typeof r !== 'object' || Array.isArray(r)) { errors.push(`${where}: relations[${i}] doit être un objet {type, cible}`); continue; }
    if (!RELATION_TYPES.includes(r.type)) errors.push(`${where}: relations[${i}].type invalide`);
    if (typeof r.cible !== 'string' || !SLUG.test(r.cible)) errors.push(`${where}: relations[${i}].cible invalide`);
  }
  if (!Array.isArray(fm.tags) || fm.tags.length < 1 || new Set(fm.tags).size !== fm.tags.length || fm.tags.some((t) => typeof t !== 'string' || t.length < 1)) errors.push(`${where}: "tags" doit être une liste non vide de chaînes uniques`);
  const f = fm.frugalite;
  if (f === null || typeof f !== 'object' || Array.isArray(f)) errors.push(`${where}: "frugalite" doit être un objet`);
  else {
    if (!['faible', 'moyen', 'fort'].includes(f.impact_tokens)) errors.push(`${where}: frugalite.impact_tokens invalide`);
    if (!['aucun', 'snippet', 'scaffold', 'codemod', 'generateur'].includes(f.levier_automatisation)) errors.push(`${where}: frugalite.levier_automatisation invalide`);
    if (!Array.isArray(f.ressources_reutilisables) || f.ressources_reutilisables.some((r) => typeof r !== 'string')) errors.push(`${where}: frugalite.ressources_reutilisables doit être une liste de chaînes`);
  }
  if (!['brouillon', 'revu', 'publie'].includes(fm.statut)) errors.push(`${where}: "statut" invalide`);
  if (fm.sources !== undefined && (!Array.isArray(fm.sources) || fm.sources.some((s) => typeof s !== 'string'))) errors.push(`${where}: "sources" doit être une liste de chaînes`);
  if (typeof fm.created !== 'string' || !DATE.test(fm.created)) errors.push(`${where}: "created" doit être au format AAAA-MM-JJ`);
  if (fm.updated !== undefined && (typeof fm.updated !== 'string' || !DATE.test(fm.updated))) errors.push(`${where}: "updated" doit être au format AAAA-MM-JJ`);
}

const files = listFicheFiles(FICHES_DIR);
const errors = [];
const ids = new Map();
const fiches = [];
for (const file of files) {
  const fm = parseYamlSubset(extractFrontmatter(readFileSync(file, 'utf8')) ?? '');
  validateFiche(fm, file, errors);
  if (fm && typeof fm.id === 'string') {
    if (ids.has(fm.id)) errors.push(`${relative(ROOT, file)}: id dupliqué "${fm.id}" (déjà dans ${ids.get(fm.id)})`);
    else ids.set(fm.id, relative(ROOT, file));
    fiches.push(fm);
  }
}
for (const fm of fiches) {
  if (!Array.isArray(fm.relations)) continue;
  for (const r of fm.relations) {
    if (r && typeof r.cible === 'string' && SLUG.test(r.cible) && !ids.has(r.cible)) {
      errors.push(`fiches: la relation "${r.type}" vers "${r.cible}" cible une fiche inexistante (${fm.id})`);
    }
  }
}

if (files.length === 0) errors.push('aucune fiche trouvée dans fiches/');

if (errors.length > 0) {
  console.error(`Validation échouée (${errors.length} erreur(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`OK: ${files.length} fiche(s) validée(s).`);
