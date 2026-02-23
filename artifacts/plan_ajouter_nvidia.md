# Plan - Ajouter le provider NVIDIA

Ce plan décrit les actions requises pour ajouter le support du provider NVIDIA (via https://integrate.api.nvidia.com/v1) à l'application Arena.

## User Review Required

L'utilisation du provider NVIDIA nécessitera une clé API NVIDIA (`NVIDIA_API_KEY`). Si vous ne l'avez pas encore définie dans votre fichier `.env`, il faudra l'ajouter avec la valeur fournie au préalable (ex: `nvapi-...`).
De plus, la liste des modèles NVIDIA sera codée en dur côté backend avec comme premier exemple `z-ai/glm5`. Êtes-vous d'accord pour rajouter cela de façon statique, ou souhaitez-vous un appel API dynamique pour lister les modèles NVIDIA (si possible) ?

## Proposed Changes

### Configuration
#### [MODIFY] .env.example
- Ajout de la variable `NVIDIA_API_KEY`.

---
### Backend

#### [MODIFY] Code/Backend/services/llm_pool.py
- Modification de la méthode `get_model` pour gérer `config.provider.upper() == "NVIDIA"`.
- Configuration spécifique : `base_url = "https://integrate.api.nvidia.com/v1"` et récupération de la clé via `os.getenv("NVIDIA_API_KEY")`.

#### [MODIFY] Code/Backend/main.py
- Dans le endpoint `GET /models`, une fois la liste d'OpenRouter récupérée, ajout en dur du/des modèle(s) NVIDIA souhaités (ex: `z-ai/glm5`) afin qu'ils soient renvoyés au Frontend et sélectionnables dans l'interface de configuration.

---
### Frontend

#### [MODIFY] Code/Frontend/src/components/debate/LLMConfigForm.tsx
- Ajout de l'option `{ id: 'NVIDIA', name: 'Nvidia' }` à la constante `PROVIDERS`.
- Modification de `filteredModels` pour que, lorsque `NVIDIA` est sélectionné, les modèles correspondants (ex: commençant par `z-ai/`, `meta/`, ou `nvidia/`) soient affichés.

## Verification Plan

### Automated Tests
- Lancer les tests unitaires via pytest (`pytest Code/Backend/test_llm_init.py` par exemple) pour valider l'instanciation correcte de ChatOpenAI. Si `test_llm_init.py` ou un autre script de test nécessite une mise à jour, nous l'adapterons.

### Manual Verification
1. Démarrer le backend et le frontend.
2. Accéder à l'interface de création/configuration de débat.
3. Vérifier que "Nvidia" est disponible dans la liste déroulante des "Providers".
4. Vérifier que les modèles associés s'affichent correctement en dessous.
5. Sauvegarder cette configuration et constater le bon fonctionnement d'une discussion sur le provider NVIDIA.
