# Ma démarche

## Ce qui était déjà en place

Quand j'ai commencé, le projet avait déjà les pages de la bourse aux compétences, les appels API et leur version mock. Il avait aussi une gestion de connexion avec les jetons, des composants UI de base, un fichier `.nvmrc` et quelques tests.

J'ai d'abord regardé le fonctionnement existant et lancé les tests et le build.

## Appels au backend et connexion

J'ai configuré le démarrage habituel (`npm run dev`) et le build (`npm run build`) en mode API. Les pages utilisent le client HTTP et envoient leurs requêtes au backend Spring Boot via le proxy Vite sur le port 8080.

J'ai gardé le mode mock séparé (`npm run dev:mock`) pour lancer les tests E2E sans dépendre d'un backend disponible. Il n'est pas utilisé par le démarrage ni par le build habituels.

## Gestion des utilisateurs

J'ai ajouté la page `/users`, réservée aux administrateurs. Elle permet de rechercher et parcourir les utilisateurs, d'en créer, d'en modifier ou d'en supprimer. La suppression demande une confirmation.

La page utilise les routes et les règles qui existaient déjà dans l'API et dans le mock. Elle affiche aussi les erreurs de validation renvoyées par le serveur.

## Composants UI et styles

Pour éviter de répéter le même code dans les pages, j'ai regroupé les éléments réutilisables dans `src/components/ui`. J'ai ajouté des composants de mise en page pour les en-têtes, les rangées, les grilles, les tableaux, les formulaires et les autres éléments partagés.

J'ai déplacé les styles Sass près des composant qui les utilisent. Les pages assemblent maintenant les composants avec des propriétés typées au lieu de choisir elles-mêmes leurs classes CSS. La feuille globale garde seulement les styles de base, comme la typographie et la remise à zéro des marges.

## Storybook

J'ai ajouté Storybook pour voir les composants séparément de l'application. Les stories montrent leurs variantes et des informations comme le chargement, les erreurs, les champs désactivés et les différents types de boutons et de badges.

## Tests et vérifications

J'ai ajouté des tests Playwright pour vérifier les parcours dans un navigateur : l'affichage de la connexion, les identifiants invalides, la navigation et la connexion administrateur. Le test admin vérifie aussi que les cinq comptes de démonstration sont toujours présents et couvre la création, la modification et la suppression d'un utilisateur.
