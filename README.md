# 🦖 DagBot2 - Orchestration de Débats IA Multimodale

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.9+-blue.svg)
![React](https://img.shields.io/badge/react-18-blue.svg)
![FastAPI](https://img.shields.io/badge/fastapi-0.100+-green.svg)

**DagBot2** est une plateforme avancée de débat et de discussion orchestrée par intelligence artificielle. Elle permet de faire interagir plusieurs personas IA avec une régulation dynamique par un orchestrateur central, le tout dans une interface utilisateur premium respectant l'esthétique **Liquid Glass**.

---

## 💎 Design System : Liquid Glass (Apple 2026)

L'application suit une charte graphique haut de gamme :
- **Atmosphère** : Translucide, organique et futuriste.
- **Palette** : Electric Blue (#007BFF), Bronze Gold (#D4AF37), Obsidian Black (#0A0A0A).
- **Matériaux** : Backdrop-blur prononcé (20px+), bords réfractifs, ombres diffuses.
- **Typographie** : Inter (SF Pro fallback) pour une lisibilité maximale.

---

## 🏗️ Architecture du Projet

Conformément au mandat d'architecte senior, le projet est structuré comme suit :

| Dossier | Description |
| :--- | :--- |
| `Cmd/` | Scripts shell autonomes pour les tâches spécifiques (lancement, ingestion). |
| `Code/` | Cœur de l'application (Backend FastAPI & Frontend React). |
| `Config/` | Centralisation de la configuration complète (YAML). |
| `Doc/` | Documentation technique (Sphinx, architecture, API). |
| `Log/` | Journaux d'exécution du système. |
| `Test/` | Suite de tests automatisés (TDD avec pytest). |

---

## 🚀 Installation et Lancement

### 1. Prérequis
- Python 3.9 ou supérieur.
- Node.js (v18+).
- Google Chrome (pour l'expérience utilisateur optimale).

### 2. Configuration
Créez un fichier `.env` à la racine (ou utilisez celui existant) avec vos clés API :
```env
OPENROUTER_API_KEY=votre_clé
OPENAI_API_KEY=votre_clé
# etc.
```

### 3. Lancement automatique
Le projet dispose d'un script d'orchestration qui gère l'installation des dépendances et le démarrage des services :
```bash
chmod +x start.sh
./start.sh
```
Ce script :
1. Vérifie les dépendances.
2. Initialise les environnements virtuels (`.venv`).
3. Installe les packages Backend (pip) et Frontend (npm).
4. Lance le serveur Backend (`uvicorn`).
5. Lance le serveur Frontend (`vite`).
6. Ouvre automatiquement Google Chrome à l'adresse `http://localhost:5173`.

---

## 🛠️ Stack Technique

### Backend (Python)
- **Framework** : FastAPI.
- **IA Orchestration** : LangChain / LangGraph.
- **Base de données** : SQLite (SQLAlchemy / Pydantic V2).
- **Qualité** : MyPy (Typage strict), Black (Formatage), Flake8 (Linting).

### Frontend (TypeScript/React)
- **Framework** : Vite + React.
- **Styling** : Tailwind CSS + Shadcn/UI (Composants Radix).
- **UX** : Framer Motion (Micro-animations), React Flow (Visualisation).
- **Fonctionnalités** : Mode sombre/clair, Multilinguisme (i18next).

---

## 🧪 Tests et Qualité

Pour lancer les tests unitaires et d'intégration :
```bash
pytest
```
*Note : Le projet respecte les standards de qualité SonarQube et les principes Lean (SRP, YAGNI, TDD).*

---

## 📄 Documentation

La documentation complète est générée dynamiquement via Sphinx et se trouve dans le répertoire `Doc/`.

---

*© 2026 DagBot Orchestrator - Conçu avec excellence par Antigravity.*
