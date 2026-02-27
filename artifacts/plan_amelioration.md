# Plan d' Améliorations Architecturales DagBot2

Ce plan détaille les actions validées pour améliorer l'architecture, la propreté du code, le typage et les performances Frontend, en respectant les principes Lean et les règles SonarQube strictes.

## Phase 1: Organisation du Répertoire (Backend)
- [ ] Déplacer les fichiers de test (`test_*.py`) du dossier `Code/Backend` vers le sous-dossier `Test/Backend`.
- [ ] Configurer la création de la base de données `dagbot2.db` dans un dossier approprié tel que `Code/Backend/data` ou `Config` au lieu depuis la racine Backend.
- [ ] Ajouter une règle dans `.gitignore` ou adapter le script de lancement pour que `uvicorn.log` soit écrit dans `Log/`.

## Phase 2: Refactoring Frontend (React)
- [ ] Extraire le composant `AvatarImg` en dehors de la fonction de rendu de `ArenaLayout.tsx`.
- [ ] Améliorer ses propriétés pour éviter qu'il ne se recreé inutilement. Cela améliorera les performances lors du streaming (qui déclenche de nombreux rendus).

## Phase 3: Typage Strict Pydantic (Backend)
- [ ] Éliminer les retours non typés (`Any`) dans `main.py`.
- [ ] Créer les modèles Pydantic de réponse (ex: `StatsResponse`, `ModelDefinition`, `PersonaTemplateResponse`) dans `models.py`.

## Phase 4: Modularisation du Backend (main.py)
- [ ] Créer des API Routers pour `discussions.py`, `personas.py`, `models.py`.
- [ ] Déplacer la logique de ces API hors de `main.py`.
- [ ] Isoler la logique complexe de résolution du prochain participant (`_resolve_next_persona`).

## Phase 5: Vérifications Finales
- [ ] Exécuter `mypy` et `flake8`.
- [ ] Exécuter `pytest` (avec `pytest Test/Backend/`).
