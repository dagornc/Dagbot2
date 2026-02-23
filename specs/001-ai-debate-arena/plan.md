# Implementation Plan: AI Debate Arena

## Technical Context
- **Backend**: FastAPI, Pydantic V2, LangChain (for LLM orchestration).
- **Frontend**: Vite, React, Tailwind CSS, Shadcn/UI components.
- **State Management**: React `useState`/`useEffect` (keeping it minimal as requested).
- **i18n**: `react-i18next`.
- **Theme**: Dark mode by default (Apple 2026 aesthetics).

## Constitution Check
- [x] Artifact-First: Plan created in `specs/001-ai-debate-arena/plan.md`.
- [x] MCP Usage: `context7` used for FastAPI and Shadcn/UI.
- [x] Quality: Strict typing (PEP 484) and SonarQube-ready structure.
- [x] Structure: Following Mandate 11 (`Code/Backend`, `Code/Frontend`, etc.).

## Proposed Changes

### [Component] Backend - Simulation Engine
- **main.py**: Update to include debate-specific endpoints.
- **models.py**: Define `Discussion`, `Persona`, `LLMConfig`, and `Message` schemas.
- **orchestrator.py**: [NEW] Logic for turn management and LLM calls via LangChain.

### [Component] Frontend - Arena UI
- **Setup Flow**: guided component for US1 (Steps: Participant count -> Persona config -> LLM settings -> Primer).
- **Arena View**: Real-time chat interface with glassmorphism (Apple 2026).
- **Intervention UI**: User input for US3.

## Phase 0: Research
- [x] FastAPI async patterns for streaming (if needed).
- [x] Shadcn/UI integration in existing project structure.

## Phase 1: Data Model & Contracts
- **Entities**: Discussion, Persona, Message.
- **API**:
    - `POST /api/v1/discussions/start`: Initialize a new arena session.
    - `POST /api/v1/discussions/{id}/step`: Trigger next AI turn.
    - `POST /api/v1/discussions/{id}/intervene`: Human message injection.

## Phase 2: Implementation
See `tasks.md` for detailed roadmap.
