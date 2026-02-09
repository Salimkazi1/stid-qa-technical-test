# Test technique QA Automation — StackOverflow (API + UI)
L’objectif est de valider :

* L’API StackExchange qui retourne les dernières questions StackOverflow
* La page web StackOverflow affichant les questions les plus récentes
* La cohérence entre l’API et l’interface web (même première question)

Le projet est développé avec **Playwright + TypeScript**.

---

## Structure du projet

tests/
├── api-latest-question.spec.ts
├── ui-first-question.spec.ts
└── api-ui-newest.spec.ts


### Description des fichiers de test

| Fichier | Type | Objectif |
|--------|------|----------|
| `api-latest-question.spec.ts` | API | Validation du contrat minimal de l’API |
| `ui-first-question.spec.ts` | UI | Extraction de la première question affichée sur la page "Newest" |
| `api-ui-newest.spec.ts` | E2E | Vérification de cohérence entre l’API et l’UI |

---

## API testée

Endpoint :

https://api.stackexchange.com/2.3/questions


Requête utilisée :

?order=desc&sort=creation&site=stackoverflow&pagesize=1


Documentation :

- https://api.stackexchange.com/docs/questions

---

## Couverture des tests API

Le test API vérifie notamment :

- Code HTTP **200**
- Présence d’un tableau `items`
- Retour d’au moins une question
- Validation des champs critiques du premier élément :

  - `question_id` (number)
  - `title` (string non vide)
  - `link` (URL valide vers une question StackOverflow)

Cela représente une validation de **contrat minimal** de l’API.

---

## Couverture des tests UI

Le test UI cible la page :

https://stackoverflow.com/questions?tab=Newest


Il permet de vérifier que :

- La liste des questions les plus récentes est affichée
- Le premier lien de question est visible
- Les informations suivantes peuvent être extraites :

  - Titre
  - URL
  - Identifiant de question (ID)

L’ID est extrait à partir de l’URL via une expression régulière :

/questions/<id>/


---

## Test End-to-End (API vs UI)

L’exigence principale est :

> La première question retournée par l’API doit correspondre à la première question affichée sur la page "Newest".

### Stratégie utilisée

- Comparaison principale sur l’**ID de question** (le plus fiable)
- Comparaison secondaire sur le titre, après normalisation (`trim` + suppression des espaces multiples)

---

## Gestion de la flakiness (contenu temps réel)

La page "Newest" évolue en temps réel, ce qui peut entraîner des faux négatifs si une nouvelle question apparaît entre :

- l’appel API
- le chargement UI

Pour limiter cela :

- un **retry unique** est appliqué en cas de mismatch entre API et UI

Cela permet de conserver un test stable sans masquer les erreurs.

---

## Note sur l’exécution multi-navigateurs

Playwright est configuré pour exécuter :

- Les tests **API** sur Chromium, Firefox et WebKit
- Les tests **UI et E2E** uniquement sur Chromium (tag `@ui`)

### Pourquoi ?

StackOverflow est un site externe public, dont le rendu peut varier selon :

- navigateur (Firefox/WebKit)
- latence réseau
- bannières de consentement
- protections anti-bot

Afin d’éviter des échecs non liés au code testé, Chromium est utilisé comme navigateur de référence pour les tests UI.

---

## Installation

Cloner le dépôt puis installer les dépendances :

```bash
npm install
Exécution des tests

