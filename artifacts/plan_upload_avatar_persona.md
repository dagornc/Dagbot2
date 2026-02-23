# Plan d'implémentation : Upload d'Avatar pour les Personas

## Objectif
Permettre à l'utilisateur de charger une image personnalisée pour illustrer un nouveau persona lors de sa création dans `PersonaWorkbench`, plutôt que de se contenter d'entrer une URL.

## Changements Backend (`Code/Backend/main.py`)
- Ajouter l'import de `UploadFile`, `File` depuis `fastapi` et `shutil`.
- Ajouter l'import de `StaticFiles` depuis `fastapi.staticfiles`.
- Créer le dossier `uploads/avatars` sous `Code/Backend` de manière dynamique au démarrage.
- Monter ce répertoire statique sur la route `/avatars`.
- Créer un nouvel endpoint `POST /api/v1/personas/upload-avatar` qui :
  - Accepte un fichier en upload (`file: UploadFile`).
  - Génère un nom de fichier unique avec `uuid`.
  - Sauvegarde le fichier dans `uploads/avatars`.
  - Retourne l'URL du fichier sauvegardé (par exemple `/avatars/nom-du-fichier.ext`).

## Changements Frontend (`Code/Frontend/src/components/debate/PersonaWorkbench.tsx`)
- Ajouter un élément `<input type="file" accept="image/*" />` caché et un bouton ou une zone cliquable pour déclencher le sélecteur de fichier.
- Créer une fonction `handleFileUpload` :
  - Appeler l'API `POST /api/v1/personas/upload-avatar` avec `FormData`.
  - Récupérer l'URL retournée.
  - Mettre à jour l'état `avatarUrl` avec l'URL complétée (en utilisant `API_HOST_URL` pour la rattacher au backend, ex: `http://localhost:8000/avatars/xxxx.jpg`).
- Améliorer l'interface utilisateur pour intégrer harmonieusement ce composant (en utilisant `lucide-react` avec l'icône `Upload` ou `ImageIcon`).

## Plan de Test (Verification)
1. **Démarrer le backend et le frontend**.
2. **Action utilisateur** : Ouvrir l'Arena, cliquer pour créer un nouveau persona.
3. **Upload** : Cliquer sur le bouton d'upload d'image, sélectionner une image locale.
4. **Vérification** : 
   - L'image se charge et une vignette ou une URL apparaît.
   - Enregistrer le persona.
   - L'image / avatar du nouveau persona s'affiche correctement dans la liste des personas de l'Arena.
