---
id: frugalite-llm
titre: Frugalité LLM — ne pas régénérer ce qui existe déjà
pilier: craft
type_fiche: critere-decision
resume: >
  Avant tout prompt de génération de code, se demander si une ressource
  existante (snippet, scaffold, codemod) ne fait pas déjà le travail : chaque
  token régénéré est un token gaspillé et une source de variabilité.
relations:
  - type: contredit
    cible: reinventer-la-roue
  - type: prerequis
    cible: reinventer-la-roue
tags:
  - llm
  - economie-de-tokens
  - reutilisation
frugalite:
  impact_tokens: fort
  levier_automatisation: scaffold
  ressources_reutilisables:
    - templates/fiche.template.md
statut: revu
created: 2026-12-11
---

## Critère de décision

Pour toute tâche de génération de code par un LLM, appliquer dans l'ordre :

1. **Réutiliser** — existe-t-il un snippet, un scaffold ou un codemod dans le dépôt ou la ressource référencée ?
2. **Composer** — peut-on assembler des ressources existantes plutôt que générer from scratch ?
3. **Générer** — seulement si aucun motif réutilisable n'existe ; dans ce cas, produire un **template** réutilisable pour la prochaine occurrence.

## Pourquoi ce n'est pas trivial pour un LLM

Un LLM optimise la réponse immédiate au prompt, pas le coût global sur la session. Sans ce critère explicite, il régénère du code répétitif à chaque prompt, ce qui augmente les tokens consommés, la variabilité des sorties et le risque de régression.

## Indicateurs

- Taux de réutilisation de ressources existantes vs génération from scratch.
- Nombre de templates/codemods créés à partir de motifs répétés (≥ 3 occurrences).
