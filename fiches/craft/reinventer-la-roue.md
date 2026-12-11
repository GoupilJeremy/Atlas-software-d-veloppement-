---
id: reinventer-la-roue
titre: Anti-pattern LLM — réinventer la roue à chaque prompt
pilier: craft
type_fiche: anti-pattern
resume: >
  Générer from scratch du code ou de la doc déjà existante dans le projet
  au lieu de réutiliser la ressource disponible : coût en tokens, variabilité
  accrue, dérive par rapport au codebase réel.
relations:
  - type: contredit
    cible: frugalite-llm
  - type: voir-aussi
    cible: frugalite-llm
tags:
  - anti-pattern
  - llm
  - cout-tokens
frugalite:
  impact_tokens: fort
  levier_automatisation: codemod
  ressources_reutilisables: []
statut: revu
created: 2026-12-11
---

## Symptômes

- Le LLM produit une nouvelle implémentation d'une fonction qui existe déjà dans le dépôt.
- De la documentation régénérée à l'identique (ou pire, légèrement différente) à chaque session.
- Aucune ressource réutilisable (snippet, template, codemod) n'est créée après un motif répété.

## Conséquences

- **Économie** : tokens consommés inutilement à chaque prompt.
- **Fiabilité** : deux implémentations divergentes d'un même motif dans le codebase.
- **Dette** : absence de leviers d'automatisation là où un motif revient.

## Contre-mesure

Appliquer le critère de décision de la fiche [frugalite-llm](frugalite-llm.md) : réutiliser, composer, puis générer — et transformer tout motif répété en ressource réutilisable.
