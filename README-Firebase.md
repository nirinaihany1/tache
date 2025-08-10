# Configuration Firebase pour TaskFlow

## Résolution rapide de l'erreur d'index

Si vous voyez l'erreur "The query requires an index", vous avez deux options :

### Option 1 : Création automatique (Recommandée)
Cliquez directement sur le lien fourni dans l'erreur de la console :
```
https://console.firebase.google.com/v1/r/project/tache-270be/firestore/indexes?create_composite=...
```

### Option 2 : Déploiement via Firebase CLI
Suivez les étapes ci-dessous.

## Index Firestore

Ce projet nécessite un index composite pour la collection `tasks` afin de permettre les requêtes filtrées et triées.

### Index requis

L'index composite suivant est requis dans `firestore.indexes.json` :

- **Collection** : `tasks`
- **Champs** :
  - `userId` (ASCENDING)
  - `createdAt` (DESCENDING)
  - `__name__` (DESCENDING)

Cet index permet la requête utilisée dans `useTasks.ts` ligne 47 :
```javascript
query(
  collection(db, 'tasks'),
  where('userId', '==', currentUser.uid),
  orderBy('createdAt', 'desc')
)
```
### Déploiement des index

Pour déployer les index Firestore :

1. Installez Firebase CLI si ce n'est pas déjà fait :
   ```bash
   npm install -g firebase-tools
   ```

2. Connectez-vous à Firebase :
   ```bash
   firebase login
   ```

3. Initialisez le projet Firebase (si pas déjà fait) :
   ```bash
   firebase init firestore
   ```

4. Déployez les index :
   ```bash
   firebase deploy --only firestore:indexes
   ```

5. Déployez les règles de sécurité :
   ```bash
   firebase deploy --only firestore:rules
   ```

### Alternative : Création automatique

Si vous préférez que Firebase crée automatiquement l'index :

1. Lancez votre application
2. Essayez de charger les tâches
3. Firebase vous donnera un lien dans la console pour créer l'index automatiquement
4. Cliquez sur le lien et attendez que l'index soit créé (peut prendre quelques minutes)

## Règles de sécurité

Les règles de sécurité dans `firestore.rules` permettent :

- Aux utilisateurs de lire/écrire leurs propres données utilisateur
- Aux utilisateurs de lire/écrire leurs propres tâches
- Aux utilisateurs de lire/écrire leurs propres catégories et projets

## Configuration du projet

Assurez-vous que votre configuration Firebase dans `src/config/firebase.ts` correspond à votre projet Firebase.

## Dépannage

Si vous rencontrez des erreurs de permissions :

1. Vérifiez que les règles Firestore sont déployées
2. Vérifiez que l'utilisateur est bien authentifié
3. Vérifiez que les index sont créés et actifs dans la console Firebase