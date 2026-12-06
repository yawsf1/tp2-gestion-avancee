# Atelier 3 — Chaîne CI/CD avec GitHub Actions

## 1. Objectif

Automatiser la vérification du code et la publication de l'application **Gestion des
apprenants** à chaque modification, en reliant Git, les branches, les tests et GitHub
Pages.

## 2. Architecture de la chaîne

```text
Développeur
   │  commit + push / pull request
   ▼
GitHub Actions
   ├── CI : checkout → Node.js 22 → npm run check → npm test
   └── CD : build → tests → push sur la branche gh-pages
                                                │
                                                ▼
                                 Application publiée (GitHub Pages)
```

Deux workflows séparent les responsabilités :

- `ci.yml` vérifie toutes les branches `main` et `develop`, ainsi que les pull requests ;
- `deploy.yml` publie uniquement après validation, sur `main`, sur un tag `v*` ou
  manuellement.

## 3. Préparation du projet aux tests

La validation est extraite dans `validation.js` afin d'être testable dans Node.js sans
navigateur :

```js
function validerNom(nom) {
  return typeof nom === "string" && nom.trim().length >= 2;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validerNom };
}
```

`index.html` charge `validation.js` avant `app.js`, et `ajouterapprenant()` utilise
`validerNom(nom)` avant de créer l'élément de liste.

Le fichier `tests/validation.test.js` contient les six cas demandés : nom valide, chaîne
vide, un seul caractère, espaces seuls, nom entouré d'espaces, valeur non textuelle.

### Résultat local

```text
# tests 6
# pass 6
# fail 0
```

```text
$ npm run check
> node --check app.js && node --check validation.js
```

La vérification syntaxique et les six tests réussissent localement avant tout envoi.

![Application avec recherche](captures/app-recherche.jpeg)

Les preuves d'exécution sont conservées dans [`preuves/`](preuves/) : succès local et
simulation d'échec.

## 4. Pipeline d'intégration continue

`.github/workflows/ci.yml` :

```yaml
name: CI - Gestion des apprenants

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  tests:
    name: Vérification et tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm run check
      - run: npm test
```

| Étape | Rôle |
| --- | --- |
| `checkout` | Récupère le code du commit ou de la pull request |
| `setup-node` | Prépare Node.js 22 dans le runner |
| `npm run check` | Détecte les erreurs de syntaxe JavaScript |
| `npm test` | Exécute les tests unitaires |

Le workflow est volontairement sans dépendance externe : aucun `npm install` n'est
nécessaire, ce qui rend le pipeline rapide et reproductible.

## 5. Contrôle qualité dans le cycle de développement

Cycle appliqué :

1. créer une branche `feature/*` depuis `develop` ;
2. développer et committer ;
3. pousser la branche et ouvrir une pull request vers `develop` ;
4. attendre le workflow CI et corriger si nécessaire ;
5. fusionner après revue, puis intégrer `develop` dans `main` pour livrer.

Une pull request dont la CI est rouge ne doit pas être fusionnée : le statut du workflow
sert de garde-fou.

### Simulation d'échec

Pour vérifier que la CI détecte une régression, `validation.js` a été modifié
temporairement en `return true;`. Les tests « refuse une chaîne vide », « refuse un nom
avec un seul caractère », etc. échouent et le pipeline passe au rouge. La version correcte
a ensuite été restaurée et le pipeline est repassé au vert.

## 6. Déploiement continu avec GitHub Pages

`.github/workflows/deploy.yml` :

```yaml
on:
  push:
    branches: [main]
    tags: ["v*"]
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm run check
      - run: npm test
      - run: |
          mkdir -p public
          cp index.html app.js validation.js style.css public/
      - uses: peaceiris/actions-gh-pages@84c30a85c19949d7eee79c4ff27748b70285e453
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./public
          publish_branch: gh-pages
          force_orphan: true
```

Points importants :

- la vérification et les tests précèdent la publication : le site n'est jamais mis à jour
  si les contrôles échouent ;
- `contents: write` permet au `GITHUB_TOKEN` de pousser sur la branche `gh-pages` ;
- `concurrency` annule un déploiement obsolète si un nouveau push arrive ;
- `force_orphan` maintient un historique de déploiement léger (un seul commit) ;
- le site est statique : seuls `index.html`, `app.js`, `validation.js` et `style.css` sont
  copiés dans `public/`.

### Source de publication

La source configurée dans **Settings → Pages** est la branche `gh-pages` (option *Deploy
from a branch*). Le workflow pousse le site sur cette branche, puis GitHub Pages le sert.
Ce choix évite de dépendre de l'environnement `github-pages` et d'un jeton
d'administration : le `GITHUB_TOKEN` du workflow suffit.

Le déploiement officiel par artefact (`actions/upload-pages-artifact` +
`actions/deploy-pages`) avait d'abord été essayé. Il exige que la source Pages soit
« GitHub Actions » ; comme le dépôt était configuré sur `gh-pages` et qu'aucun jeton
d'administration n'était disponible pour modifier ce réglage, le pipeline a été basculé
vers la publication par branche, qui ne demande aucune intervention manuelle.

Remarque : lorsqu'un push sur `main` et un tag sont publiés presque simultanément,
`concurrency` annule le run le plus ancien au profit du plus récent. C'est le comportement
attendu : le dernier run publie l'état courant du dépôt.

## 7. Versionnement et release

Les tags suivent le versionnement sémantique :

```bash
git tag -a v1.1.0 -m "Recherche d'apprenants et pipeline CI/CD"
git push origin v1.1.0
```

Le tag `v1.1.0` identifie la version livrée avec la recherche et la chaîne CI/CD. Un tag
peut servir de base à une *release* GitHub avec description des fonctionnalités. Le
workflow de déploiement accepte aussi les tags `v*` : publier un tag déclenche un
déploiement de la version correspondante.

## 8. Résultats

| Élément | Résultat |
| --- | --- |
| Tests locaux | 6/6 réussis |
| Vérification syntaxique | Réussie |
| Workflow CI | Vert sur `develop` et `main` (runs 47698432353 et 47698565975) |
| Workflow CD | Vert (runs [47699349575](https://github.com/yawsf1/tp2-gestion-avancee/actions/runs/47699349575) et [47700796505](https://github.com/yawsf1/tp2-gestion-avancee/actions/runs/47700796505)) |
| CD sur tag `v1.1.0` | Vert (run [47699951066](https://github.com/yawsf1/tp2-gestion-avancee/actions/runs/47699951066)) |
| Déploiement Pages | Build `gh-pages` réussi (run 47699366223 puis 47699977552) |
| URL publiée | <https://yawsf1.github.io/tp2-gestion-avancee/> — HTTP 200 |

## 9. Réponses aux questions

**Différence entre un test local et un test dans GitHub Actions ?**
Le test local s'exécute sur la machine du développeur avec son environnement ; le test
dans Actions s'exécute sur un runner propre et standardisé, à partir du code réellement
poussé. Il valide donc ce que verront les autres membres de l'équipe.

**Pourquoi exécuter le pipeline sur les pull requests ?**
Pour bloquer une fusion qui casserait `develop` ou `main` et fournir une preuve de
qualité avant la revue.

**Que signifie une exécution rouge ?**
Au moins une étape a échoué : syntaxe invalide, test en échec ou problème
d'environnement. Le code ne doit pas être fusionné tant que la cause n'est pas corrigée.

**Différence entre commit, tag et release GitHub ?**
Un commit est un instantané du code ; un tag est une référence immuable vers un commit ;
une release est une publication GitHub associée à un tag, avec des notes et des
artefacts.

## 10. Limites et améliorations

- Ajouter ESLint/Prettier pour un contrôle de style plus poussé ;
- ajouter un test de bout en bout du DOM avec Playwright ;
- verrouiller les actions par SHA pour renforcer la sécurité de la chaîne ;
- ajouter un environnement de préproduction avant `main`.
