# DagBot2 Setup Guide

Ce projet utilise une architecture découplée avec un backend FastAPI et un frontend React/Vite.

## Prérequis
- Python 3.9+
- Node.js (v18+)
- Google Chrome (pour le lancement via start.sh)

## Lancement Rapide
Exécutez simplement le script à la racine :
```bash
./start.sh
```

## Structure du Projet (Mandat 11)
- `Cmd/` : Scripts de démarrage individuels.
- `Code/Backend/` : API FastAPI, Pydantic V2, typing strict.
- `Code/Frontend/` : React, Tailwind CSS, Shadcn/UI, i18next.
- `Config/` : Configuration `global.yaml`.
- `Doc/` : Documentation technique.
- `Log/` : Logs applicatifs.
- `Test/` : Tests pytest.

## Backend
Le backend est accessible sur `http://localhost:8000`.
La documentation API (Swagger) est sur `http://localhost:8000/docs`.

## Frontend
Le frontend est accessible sur `http://localhost:5173`.
- Support Multi-langue (FR/EN).
- Mode Sombre/Clair intégré.
- Design System basé sur Shadcn/UI.
