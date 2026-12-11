---
# id: slug unique en kebab-case, identique au nom du fichier
id: ma-nouvelle-fiche
titre: Titre de la fiche
# langages | craft | design-patterns | methodologies
pilier: craft
# concept | pattern | anti-pattern | critere-decision | trade-off | ressource | template | codemod
type_fiche: concept
# 20 à 300 caractères, au-delà des généralités connues des LLM
resume: >
  Résumé en une ou deux phrases : critère de décision, anti-pattern,
  trade-off ou ressource actionnable.
relations:
  # type: complete | contredit | exemple-de | prerequis | inspire | voir-aussi
  # cible: id d'une fiche existante
  - type: voir-aussi
    cible: frugalite-llm
tags:
  - tag-1
  - tag-2
frugalite:
  # impact_tokens: faible | moyen | fort
  impact_tokens: moyen
  # levier_automatisation: aucun | snippet | scaffold | codemod | generateur
  levier_automatisation: aucun
  ressources_reutilisables: []
# brouillon | revu | publie
statut: brouillon
# sources: []
created: 2026-12-11
# updated: 2026-12-11
---

## Corps de la fiche

Contenu Markdown : explication, exemples concrets, code si pertinent.

## Pourquoi cette fiche existe (anti-bruit)

Ce que cette fiche apporte au-delà de ce qu'un LLM sait déjà.
