# Atlas Software Développement

Un **Atlas Web** faisant office de *LLM Wiki / Second Brain* sur quatre piliers de l'ingénierie logicielle, pour que le LLM devienne un véritable software ingénieur — et pour garder une exploration visuelle et cartographique pour l'humain.

## Vision

Aider des LLMs (et des développeurs) à concevoir, implémenter et maintenir des logiciels à un niveau état de l'art, en évitant que le LLM ne régénère du code répétitif ou ne réinvente la roue à chaque prompt.

L'approche centrale : **LLM as Software Engineer frugal et intelligent** — combiner ressources existantes (snippets, scaffolding, codemods) et création de templates/générateurs dès qu'un motif revient.

## Les quatre piliers

1. **Langages informatiques**
2. **Bonnes pratiques Craft**
3. **Design Patterns**
4. **Méthodologies de développement logiciel**

## Garde-fous anti-bruit

Une fiche n'a le droit d'exister que si elle va au-delà des généralités déjà connues des LLMs. Sont attendus : critères de décision, anti-patterns LLM, trade-offs explicites et relations typées entre fiches.

Chaque fiche porte des champs dédiés à la frugalité : `impact_tokens`, `levier_automatisation`, `ressources_reutilisables`.

## Structure du dépôt

```
├── fiches/                  # Fiches atomiques (Markdown + frontmatter YAML)
│   └── <pilier>/<id>.md
├── schemas/fiche.schema.json  # Contrat de structure des fiches
├── docs/schema.md           # Documentation du schéma de données
├── templates/fiche.template.md  # Gabarit de nouvelle fiche
├── tools/validate-fiches.mjs   # Validation zero-dependency (CI)
└── .github/workflows/       # CI de validation des fiches
```

## Schéma de données (résumé)

Chaque fiche est un fichier Markdown avec un frontmatter YAML validé contre `schemas/fiche.schema.json` :

- `id`, `titre`, `pilier` (`langages` | `craft` | `design-patterns` | `methodologies`), `type_fiche`
- `resume`, `tags`, `statut` (`brouillon` | `revu` | `publie`)
- `relations` : liens typés vers d'autres fiches (`complete`, `contredit`, `exemple-de`, `prerequis`, `inspire`, `voir-aussi`)
- `frugalite` : `impact_tokens`, `levier_automatisation`, `ressources_reutilisables`

Détail complet dans [docs/schema.md](docs/schema.md).

## Validation

Chaque fiche est validée en CI (sans dépendance externe) :

```bash
node tools/validate-fiches.mjs
```

La validation contrôle le frontmatter contre le schéma, l'unicité des `id`, la correspondance `nom de fichier == id`, et l'existence des cibles de `relations`.

## Roadmap — 8 semaines vers la V1

| Semaine | Objectif |
|---|---|
| S1 | Cadrage V1, schéma de données, choix de la stack |
| S2 | Socle technique, validation du schéma, gabarit de fiche |
| S3–S4 | Production du Lot 1 de fiches et câblage des relations |
| S5 | Vue Atlas / cartographie + assemblage/export de contexte pour LLMs |
| S6 | Production du Lot 2 et tests terrain avec des LLMs |
| S7 | Retours pairs, polish UX et performance |
| S8 | Mise en ligne de la V1 et cadrage de la V2 |

Les jalons et issues de suivi sont dans les [Milestones](https://github.com/GoupilJeremy/Atlas-software-d-veloppement-/milestones) et [Issues](https://github.com/GoupilJeremy/Atlas-software-d-veloppement-/issues) du dépôt.

## Contribuer

1. Créer une fiche à partir de [templates/fiche.template.md](templates/fiche.template.md)
2. Placer le fichier dans `fiches/<pilier>/<id>.md` (`id` = nom de fichier)
3. Relier la fiche aux fiches existantes via `relations`
4. `node tools/validate-fiches.mjs` doit passer en local, puis la CI valide la PR

## Licence

MIT — voir [LICENSE](LICENSE).
