# Schéma de données des fiches

Le contrat de structure est défini dans [`schemas/fiche.schema.json`](../schemas/fiche.schema.json) (JSON Schema draft 2020-12). Il est appliqué au **frontmatter YAML** de chaque fiche Markdown par [`tools/validate-fiches.mjs`](../tools/validate-fiches.mjs) (validateur zero-dependency, exécuté en CI).

## Conventions de stockage

- Une fiche = un fichier `fiches/<pilier>/<id>.md`.
- Le champ `id` doit être égal au nom du fichier (sans l'extension `.md`).
- Les `id` sont des slugs en kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`) et uniques dans tout l'Atlas.

## Champs

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| `id` | slug kebab-case | oui | Identifiant unique, = nom de fichier |
| `titre` | string (3–120) | oui | Titre de la fiche |
| `pilier` | enum | oui | `langages`, `craft`, `design-patterns`, `methodologies` |
| `type_fiche` | enum | oui | `concept`, `pattern`, `anti-pattern`, `critere-decision`, `trade-off`, `ressource`, `template`, `codemod` |
| `resume` | string (20–300) | oui | Accroche au-delà des généralités connues des LLM |
| `relations` | liste d'objets | oui (peut être vide) | Liens typés vers d'autres fiches, voir ci-dessous |
| `tags` | liste de strings (≥1, uniques) | oui | |
| `frugalite` | objet | oui | Champs de frugalité, voir ci-dessous |
| `statut` | enum | oui | `brouillon`, `revu`, `publie` |
| `sources` | liste de strings | non | Références externes ou internes |
| `created` / `updated` | date `AAAA-MM-JJ` | `created` oui | |

## Relations typées

Chaque relation est un objet `{ type, cible }` où `cible` est l'`id` d'une autre fiche (le validateur vérifie qu'elle existe) :

- `complete` — la fiche cible apporte un complément
- `contredit` — la fiche cible contredit un point
- `exemple-de` — la fiche cible est un exemple concret de celle-ci
- `prerequis` — la fiche cible doit être lue avant
- `inspire` — la fiche cible s'inspire de celle-ci
- `voir-aussi` — lecture connexe recommandée

## Bloc `frugalite`

| Champ | Valeurs | Rôle |
|---|---|---|
| `impact_tokens` | `faible`, `moyen`, `fort` | Coût/économie de tokens apporté par la fiche |
| `levier_automatisation` | `aucun`, `snippet`, `scaffold`, `codemod`, `generateur` | Niveau d'automatisation réutilisable |
| `ressources_reutilisables` | liste de chemins/liens | Snippets, templates, codemods associés |

## Exemple minimal

```yaml
---
id: exemple-minimal
titre: Exemple minimal
pilier: craft
type_fiche: concept
resume: Fiche d'exemple montrant la structure minimale requise par le schéma.
relations:
  - type: voir-aussi
    cible: frugalite-llm
tags:
  - exemple
frugalite:
  impact_tokens: faible
  levier_automatisation: aucun
  ressources_reutilisables: []
statut: brouillon
created: 2026-12-11
---
```

## Règle anti-bruit

Le champ `resume` (20–300 caractères) et le corps de la fiche doivent apporter une information **non triviale pour un LLM** : critère de décision, anti-pattern, trade-off ou ressource actionnable. Une fiche qui se contente de généralités doit être refusée en revue (`statut: brouillon` tant que ce n'est pas le cas).
