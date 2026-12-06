# Atelier 2 — Gestion avancée du code source avec Git

## 1. Contexte et objectifs

L'application **Gestion des apprenants** est développée par une équipe qui doit ajouter
des fonctionnalités, corriger des bugs et préparer des livraisons sans perturber la
branche principale. Cet atelier met en œuvre une stratégie de branches inspirée de Git
Flow, la gestion des conflits, `stash`, `merge`, `rebase`, `cherry-pick`, `revert`,
`reset`, le versionnement sémantique et les hotfix.

## 2. Stratégie de branches

| Branche | Rôle |
| --- | --- |
| `main` | Versions stables et livrées |
| `develop` | Intégration des fonctionnalités |
| `feature/*` | Développement d'une fonctionnalité |
| `hotfix/*` | Correction urgente en production |

Branches utilisées dans ce dépôt :

- `feature/suppression-apprenant` : ajout du bouton de suppression ;
- `feature/modification-titre` et `feature/modification-description` : simulation du
  conflit sur le titre du `README.md` ;
- `feature/recherche` : recherche d'apprenants, rebasée sur `develop` ;
- `hotfix/validation-nom` : validation d'au moins deux caractères ;
- `demo/cherry-pick` : commit inutile puis `revert` ;
- `demo/cherry-pick-recherche` : `cherry-pick` du commit de recherche ;
- `demo/reset` et `demo/reset-recherche` : démonstration de `reset --soft`.

## 3. Initialisation et historique

```bash
mkdir tp2-gestion-avancee
cd tp2-gestion-avancee
git init
git branch -M main

git status
git add .
git commit -m "feat: initialiser l'application de gestion des apprenants"
git log --oneline
```

```text
c26bd7e feat: initialiser l'application de gestion des apprenants
```

Création de `develop` :

```bash
git switch -c develop
git push -u origin develop
```

## 4. Fonctionnalité de suppression

```bash
git switch -c feature/suppression-apprenant
```

`app.js` reçoit la fonction `supprimerapprenant(bouton)` et le bouton **Supprimer** est
ajouté à chaque apprenant.

```bash
git add app.js
git commit -m "feat: ajouter la suppression des apprenants"
git switch develop
git merge --no-ff feature/suppression-apprenant
```

`--no-ff` force un commit de fusion explicite : l'historique conserve la trace de la
branche et de son intégration, même lorsqu'une avance rapide était possible.

## 5. Conflit de fusion et résolution

Deux branches modifient le même titre du `README.md` :

```bash
git switch develop
git switch -c feature/modification-titre
# README.md : "# Plateforme universitaire des apprenants"
git commit -am "docs: modifier le titre de la documentation"

git switch develop
git switch -c feature/modification-description
# README.md : "# Application de suivi académique"
git commit -am "docs: actualiser le titre du projet"

git switch develop
git merge --no-ff feature/modification-titre
git merge --no-ff feature/modification-description   # conflit
```

Marqueurs produits par Git :

```text
<<<<<<< HEAD
# Plateforme universitaire des apprenants
=======
# Application de suivi académique
>>>>>>> feature/modification-description
```

Après revue, le titre retenu est `# Application de suivi académique` (titre final du
projet). Les marqueurs sont supprimés puis :

```bash
git add README.md
git commit -m "merge: resoudre le conflit de documentation"
```

## 6. Démonstration de `git stash`

```text
$ git status --short
 M app.js
$ git stash push -m "travail temporaire sur la recherche"
$ git status --short
$ git stash list
stash@{0}: On develop: travail temporaire sur la recherche
$ git stash pop
$ git status --short
 M app.js
```

Le `stash` est plus pratique qu'un commit lorsqu'on doit changer de tâche rapidement avec
des modifications incomplètes : on les met de côté sans polluer l'historique, puis on les
restaure. `git stash apply` restaure sans supprimer l'élément de la liste ; `git stash
pop` le restaure et le retire.

## 7. Rebase de la recherche

```bash
git switch develop
git switch -c feature/recherche
# index.html : champ de recherche
# app.js : fonction rechercherApprenant()
git add index.html app.js
git commit -m "feat: implementer la recherche d'apprenants"

git switch develop
# README.md : ajout de la section Contexte
git add README.md
git commit -m "docs: preciser le contexte du projet"

git switch feature/recherche
git rebase develop
```

Le `rebase` rejoue le commit de fonctionnalité au-dessus de la nouvelle tête de
`develop`. L'historique devient linéaire, sans commit de fusion.

```text
dd328ed feat: implementer la recherche d'apprenants
9e00b4a docs: preciser le contexte du projet
2b85204 Merge branch 'hotfix/validation-nom' into develop
```

## 8. Cherry-pick

Le commit de recherche est rejoué sur une branche de démonstration créée avant
l'intégration de la fonctionnalité dans `develop` :

```bash
git switch -c demo/cherry-pick-recherche 9e00b4a
git cherry-pick dd328ed
```

```text
e06bbcc feat: implementer la recherche d'apprenants
9e00b4a docs: preciser le contexte du projet
```

Le `cherry-pick` copie un commit précis sur la branche courante. Il est utile pour
transférer une correction urgente sur une branche de maintenance sans fusionner toute
une branche.

### Comparaison

| Commande | Effet |
| --- | --- |
| `git merge` | Fusionne deux histoires en conservant les commits et un point de fusion |
| `git rebase` | Rejoue les commits sur une nouvelle base et linéarise l'historique |
| `git cherry-pick` | Applique un commit isolé sur la branche courante |

Un `rebase` est à éviter sur une branche partagée déjà publiée, car il réécrit les
identifiants des commits : les autres développeurs voient un historique divergent et
doivent forcer la synchronisation.

## 9. Revert et reset

### Revert du commit inutile

```bash
git switch demo/cherry-pick
git revert 877239f
```

```text
468da57 Revert "test: commit inutile pour exercice"
877239f test: commit inutile pour exercice
```

`git revert` crée un nouveau commit qui annule les changements du commit ciblé. Il ne
supprime rien de l'historique : c'est la méthode sûre pour une branche partagée.

### Reset sur une branche de démonstration

```bash
git switch -c demo/reset-recherche develop
# commit temporaire
git reset --soft HEAD~1
```

```text
$ git status --short
M  app.js
$ git log --oneline -2
0fdaa00 Merge branch 'feature/recherche' into develop
9e00b4a docs: preciser le contexte du projet
```

- `--soft` : le commit disparaît, les modifications restent indexées ;
- `--mixed` (défaut) : les modifications restent dans le répertoire de travail mais
  sortent de l'index ;
- `--hard` : l'index et les fichiers suivis sont réinitialisés ; des modifications
  peuvent être perdues.

`reset --hard` ne doit pas être utilisé sur un travail important ou déjà partagé.

## 10. Versionnement sémantique et hotfix

Format `MAJOR.MINOR.PATCH` :

- `1.0.0` : première version stable ;
- `1.1.0` : nouvelle fonctionnalité compatible (recherche) ;
- `1.1.1` : correction compatible ;
- `2.0.0` : changement incompatible.

Livraison de la version stable :

```bash
git switch develop
git switch main
git merge --no-ff develop -m "release: preparer la version 1.0.0"
git tag -a v1.0.0 -m "Version stable 1.0.0"
```

Hotfix de validation :

```bash
git switch main
git switch -c hotfix/validation-nom
# app.js : if (nom.length < 2) { ... }
git commit -am "fix: renforcer la validation du nom"
git switch main
git merge --no-ff hotfix/validation-nom
git tag -a v1.0.1 -m "Correctif urgent 1.0.1"

git switch develop
git merge --no-ff hotfix/validation-nom
```

Le hotfix doit être reporté dans `develop` pour que la prochaine livraison contienne
également la correction et ne la perde pas.

## 11. Publication sur GitHub

```bash
git remote add origin https://github.com/yawsf1/tp2-gestion-avancee.git
git push -u origin main
git push -u origin develop
git push origin --tags
```

## 12. Réponses aux questions

**Différence entre `git add` et `git commit` ?**
`git add` prépare les modifications dans l'index ; `git commit` enregistre cet index dans
l'historique local.

**À quoi sert `git status` ?**
À visualiser l'état des fichiers (modifiés, indexés, non suivis) avant de committer.

**Que montre `git log --oneline` ?**
Les commits de façon compacte (hash court + message).

**Pourquoi une branche par fonctionnalité ?**
Pour isoler le travail, faciliter la revue et éviter de casser `main` ou `develop`.

**Différence entre `main` et `develop` ?**
`main` ne contient que des versions stables livrées ; `develop` intègre les
fonctionnalités validées en attente de livraison.

**Intérêt de `--no-ff` ?**
Conserver un commit de fusion explicite et lisible, qui matérialise l'intégration de la
branche.

**Que représentent `<<<<<<<`, `=======` et `>>>>>>>` ?**
Les délimiteurs des versions en conflit : version de la branche courante (`HEAD`), puis
version de la branche fusionnée.

**Pourquoi Git ne résout-il pas le conflit automatiquement ?**
Parce que les deux branches modifient la même zone avec des contenus différents ; Git ne
peut pas deviner l'intention de l'équipe.

**Pourquoi vérifier le fichier avant de valider ?**
Pour s'assurer qu'aucun marqueur de conflit ne reste et que le contenu retenu est
cohérent et testé.

**Dans quel cas `stash` est-il préférable à un commit ?**
Pour mettre de côté un travail incomplet afin de changer de branche ou de tâche, sans
créer un commit temporaire dans l'historique.

**Pourquoi éviter `rebase` sur une branche partagée ?**
Il réécrit l'historique ; les autres clones divergent et doivent être resynchronisés
manuellement.

**Quand utiliser `cherry-pick` ?**
Pour appliquer une correction précise d'une branche sur une autre (par exemple un hotfix
sur `main`) sans fusionner toute la branche.

## 13. Livrables de l'atelier

- [x] Dépôt Git avec `main` et `develop`
- [x] Branches `feature/*` et `hotfix/*`
- [x] Conflit résolu avec commit de résolution
- [x] Démonstrations de `stash`, `rebase` et `cherry-pick`
- [x] `revert` et exercice `reset`
- [x] Tags `v1.0.0` et `v1.0.1`
- [x] Historique consultable avec `git log --oneline --graph --decorate --all`

## 14. Historique final (extrait)

```text
* 468da57 (demo/cherry-pick) Revert "test: commit inutile pour exercice"
* 877239f test: commit inutile pour exercice
| * e06bbcc (demo/cherry-pick-recherche) feat: implementer la recherche d'apprenants
| | * 0fdaa00 (develop, demo/reset-recherche) Merge branch 'feature/recherche' into develop
| |/|
| | * dd328ed (feature/recherche) feat: implementer la recherche d'apprenants
| |/
| * 9e00b4a docs: preciser le contexte du projet
| | * 714d178 (origin/main, main) Merge pull request #1 from yawsf1/develop
| | |\
| | |/
| |/|
| * | 2b85204 (origin/develop) Merge branch 'hotfix/validation-nom' into develop
|/| |
| | * 4429475 (tag: v1.0.1) Merge branch 'hotfix/validation-nom'
| | |\
| | |/
| |/|
| * | 5bfac1e fix: renforcer la validation du nom
|/ /
* | 8f4343e (tag: v1.0.0) merge: resoudre le conflit de documentation
```
