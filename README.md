# Gestion des apprenants — DevOps TP2 & TP3

[![CI](https://github.com/yawsf1/tp2-gestion-avancee/actions/workflows/ci.yml/badge.svg)](https://github.com/yawsf1/tp2-gestion-avancee/actions/workflows/ci.yml)
[![CD](https://github.com/yawsf1/tp2-gestion-avancee/actions/workflows/deploy.yml/badge.svg)](https://github.com/yawsf1/tp2-gestion-avancee/actions/workflows/deploy.yml)

Application web statique de gestion des apprenants, utilisée pour mettre en œuvre une
stratégie de branches Git (Atelier 2) puis une chaîne CI/CD complète avec GitHub Actions
et GitHub Pages (Atelier 3).

## Fonctionnalités

- Ajouter un apprenant avec validation du nom ;
- Supprimer un apprenant ;
- Rechercher un apprenant en temps réel ;
- Interface responsive en HTML, CSS et JavaScript.

## Démonstration

Application publiée : <https://yawsf1.github.io/tp2-gestion-avancee/>

![Interface de l'application](docs/captures/app.jpeg)

## Structure du projet

```text
tp2-gestion-avancee/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Intégration continue
│       └── deploy.yml             # Déploiement continu GitHub Pages
├── tests/
│   └── validation.test.js         # 6 tests unitaires
├── index.html
├── style.css
├── app.js
├── validation.js                  # Fonction testable validerNom()
├── package.json
├── RAPPORT-TP2.md                 # Compte rendu de l'atelier Git avancé
└── docs/
    └── compte-rendu-tp3.md        # Compte rendu CI/CD
```

## Exécution locale

L'application ne nécessite aucune dépendance : `validation.js`, `app.js` et `style.css`
sont chargés directement par le navigateur.

```bash
# servir le dossier (évite les restrictions file://)
python3 -m http.server 8000
```

Ouvrir <http://localhost:8000>.

## Tests et vérification

Node.js 20 ou plus récent est requis.

```bash
npm test        # 6 tests unitaires (node:test)
npm run check   # vérification syntaxique de app.js et validation.js
```

Les tests couvrent : nom valide, chaîne vide, un seul caractère, espaces seuls, espaces
autour d'un nom valide et valeur non textuelle.

## Intégration continue (CI)

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) se déclenche sur chaque
`push` et `pull request` vers `main` et `develop`, ainsi qu'à la demande
(`workflow_dispatch`).

1. Récupération du code (`actions/checkout`) ;
2. Installation de Node.js 22 (`actions/setup-node`) ;
3. Vérification de la syntaxe (`npm run check`) ;
4. Exécution des six tests (`npm test`).

Une pull request ne doit être fusionnée que si le workflow est vert.

## Déploiement continu (CD)

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) se déclenche :

- sur `push` vers `main` ;
- sur `push` d'un tag `v*` (publication d'une version) ;
- manuellement (`workflow_dispatch`).

Le job unique `deploy` rejoue la vérification et les tests, prépare le dossier `public/`,
puis pousse son contenu sur la branche `gh-pages` avec `peaceiris/actions-gh-pages` et le
`GITHUB_TOKEN` du workflow (`contents: write`). Le site n'est donc publié que si les
contrôles réussissent.

### Source GitHub Pages

La source de publication du dépôt est la branche `gh-pages` (**Settings → Pages → Deploy
from a branch**). Le workflow met cette branche à jour à chaque livraison ; GitHub Pages la
sert ensuite automatiquement. Cette approche fonctionne avec les droits par défaut du
`GITHUB_TOKEN`, sans jeton d'administration ni environnement `github-pages`.

Dernier déploiement vérifié : run [47700796505](https://github.com/yawsf1/tp2-gestion-avancee/actions/runs/47700796505),
site disponible en HTTP 200 sur <https://yawsf1.github.io/tp2-gestion-avancee/>.

## Stratégie Git

| Branche | Rôle |
| --- | --- |
| `main` | Versions stables déployées |
| `develop` | Intégration des fonctionnalités |
| `feature/*` | Développement d'une fonctionnalité |
| `hotfix/*` | Correction urgente en production |

Le dépôt contient l'historique de l'atelier 2 : fusion avec conflit résolu, `stash`,
`rebase`, `cherry-pick`, `revert`, `reset`, hotfix et tags.

## Versions

| Tag | Contenu |
| --- | --- |
| `v1.0.0` | Version stable de l'atelier 2 |
| `v1.0.1` | Hotfix de validation du nom |
| `v1.1.0` | Recherche d'apprenants et chaîne CI/CD |

## Comptes rendus

- [Atelier 2 — Git avancé](RAPPORT-TP2.md)
- [Atelier 3 — CI/CD](docs/compte-rendu-tp3.md)

## Auteur

Youssef Laayadi — TP DevOps.
