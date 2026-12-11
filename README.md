# Atlas-software-d-veloppement-

Atlas concernant tout le software développement sous forme de LLM wiki / second brain. Pour que le LLM devienne un véritable software ingénieur.

## MVP — Semaines 1–2

Site statique sans build : **HTML5 + CSS3 + JavaScript (Web Components)**.
Permet de consulter et d'exporter le wiki pour les **20 langages du top 20**.

### Lancer le site

```bash
npm run serve        # ou : python3 -m http.server 8000
# ouvrir http://localhost:8000
```

(Un serveur HTTP est nécessaire car le site charge des JSON via `fetch`.)

### Valider les données

```bash
npm run validate     # ou : node tools/validate.mjs
```

### Structure

```
index.html               page unique
css/styles.css           styles
data/index.json          index des langages (top 20)
data/languages/*.json    une fiche wiki par langage (fiches atomiques)
data/schema-card.json    contrat de structure d'une fiche
js/components/           Web Components (atlas-app, sidebar, panel, card)
js/lib/markdown.js       mini-rendu Markdown
tools/validate.mjs       validation des données (zéro dépendance)
```

### Schéma d'une fiche

Chaque fiche est atomique et validable : `id`, `titre`, `pilier`
(`langages` | `craft` | `patterns` | `methodologies`), `tags`, `resume`,
`contenu` (Markdown), `relations` typées, plus les champs de frugalité :
`impact_tokens`, `levier_automatisation`, `ressources_reutilisables`.

### Export contexte LLM

Depuis la page d'un langage : **Copier le contexte LLM** (presse-papiers) ou
**Télécharger .md** pour injecter le wiki dans un prompt.
