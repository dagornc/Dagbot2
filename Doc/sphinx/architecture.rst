Architecture
============

Vue d'ensemble
--------------

DagBot2 Arena est une application de débat IA multi-personas. L'architecture se compose de :

- **Backend** (FastAPI) : API REST + SSE streaming, orchestration LLM, persistence SQLite
- **Frontend** (React/Vite) : Interface utilisateur responsive avec i18n FR/EN

Composants Backend
------------------

.. code-block:: text

   Code/Backend/
   ├── main.py              # FastAPI application, endpoints, middleware
   ├── models.py            # Pydantic data models (Discussion, Persona, etc.)
   ├── models_db.py         # SQLAlchemy ORM models
   ├── database.py          # Database engine & session factory
   └── services/
       ├── cache.py          # TTLCache — thread-safe cache with eviction
       ├── export.py         # ExportService — Markdown & HTML generation
       ├── persistence.py    # PersistenceService — SQLite CRUD
       ├── llm_pool.py       # LLM connection pool (OpenRouter/LangChain)
       └── debate/
           └── orchestrator.py   # ArenaOrchestrator — turn management & SSE

Flux de données
---------------

.. code-block:: text

   Client → FastAPI → Orchestrator → LangChain → OpenRouter API
                  ↕                      ↕
              TTLCache              Persistence (SQLite)

API Endpoints
-------------

Voir :doc:`api` pour la référence complète des endpoints.
