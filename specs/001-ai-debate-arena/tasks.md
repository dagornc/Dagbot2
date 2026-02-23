# Tasks: AI Debate Arena

**Input**: Design documents from `/specs/001-ai-debate-arena/`
**Prerequisites**: plan.md, spec.md

## Phase 1: Setup (Feature-Specific)

**Purpose**: Initializing feature-specific resources and structure.

- [x] T001 [P] Create directory for debate-specific backend logic in `Code/Backend/services/debate/`
- [x] T002 [P] Create directory for debate-specific frontend components in `Code/Frontend/src/components/debate/`
- [x] T003 Update `Config/global.yaml` with debate-specific constants (e.g., default temperature, max personas)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared backend entities and core orchestration logic.

- [x] T004 [P] Update `Code/Backend/models.py` with `LLMConfig`, `Persona`, and `Discussion` entities
- [x] T005 Implement `LLMPoolService` in `Code/Backend/services/llm_pool.py` to manage multi-provider connections
- [x] T006 [P] Implement base `ArenaOrchestrator` in `Code/Backend/services/debate/orchestrator.py`
- [x] T007 [P] Create `GET /api/v1/personas/templates` for predefined roles in `Code/Backend/main.py`

**Checkpoint**: Core data models and LLM management are ready.

---

## Phase 3: User Story 1 - Complex Multi-Persona Debate (Priority: P1) 🎯 MVP

**Goal**: Guided setup flow and basic arena view.

**Independent Test**: Complete the setup form and verify the simulation starts in the arena.

### Implementation for User Story 1

- [x] T008 [P] [US1] Create `PersonaSelector` component in `Code/Frontend/src/components/debate/PersonaSelector.tsx`
- [x] T009 [P] [US1] Create `DiscussionSettings` form in `Code/Frontend/src/components/debate/DiscussionSettings.tsx`
- [x] T010 [US1] Implement `POST /api/v1/discussions/start` endpoint in `Code/Backend/main.py`
- [x] T011 [US1] Create `ArenaLayout` component with glassmorphism in `Code/Frontend/src/components/debate/ArenaLayout.tsx`
- [x] T012 [US1] Integrate setup flow into `Code/Frontend/src/App.tsx`

**Checkpoint**: User Story 1 is functional (MVP).

---

## Phase 4: User Story 2 - Multi-Provider LLM Configurations (Priority: P2)

**Goal**: Assign different providers/models to personas.

**Independent Test**: Toggle between OpenAI/OpenRouter for different personas and verify backend logs.

### Implementation for User Story 2

- [x] T013 [P] [US2] Create `LLMConfigForm` component in `Code/Frontend/src/components/debate/LLMConfigForm.tsx`
- [x] T014 [US2] Update `LLMPoolService` to support dynamic provider switching based on `Persona` config
- [x] T015 [US2] Update setup flow to include per-persona LLM selection
- [x] T016 [US2] Add provider-specific error handling and tooltips in the UI

---

## Phase 5: User Story 3 - Orchestrator and Human Participation (Priority: P2)

**Goal**: AI orchestrator logic and manual human intervention.

**Independent Test**: Trigger an orchestrator turn and then use the human input field.

### Implementation for User Story 3

- [x] T017 [US3] Implement `OrchestratorLogic` (turn passing, summary) in `Code/Backend/services/debate/orchestrator.py`
- [x] T018 [P] [US3] Create `HumanIntervention` input component in `Code/Frontend/src/components/debate/HumanIntervention.tsx`
- [x] T019 [US3] Implement `POST /api/v1/discussions/{id}/intervene` endpoint in `Code/Backend/main.py`
- [x] T020 [US3] Update Arena UI to reflect orchestrator status and human turns

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T021 [P] Implement responsive layout fixes for mobile devices
- [x] T022 [P] Add fluid micro-animations (Framer Motion or CSS) to chat messages
- [x] T023 Finalize French/English translations for all new components
- [x] T024 Generate Sphinx documentation for debate services in `Doc/sphinx/`

---

## Dependencies & Execution Order

1. **Foundational (T004-T007)**: Must be completed first.
2. **US1 (P1)**: High priority, follows foundation.
3. **US2 & US3**: Can be worked on in parallel after US1 setup components are ready.
4. **Polish**: Final step.

## Parallel Opportunities

- Frontend components (T008, T009) can be built while backend endpoints (T010) are pending, using mock data.
- US2 UI (T013) and US3 UI (T018) can be developed simultaneously.
