# Tasks: Arena V2 Enhancements

**Input**: Design documents from `/specs/002-arena-v2-enhancements/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/api.md

## Phase 1: Setup

**Purpose**: Initializing database infrastructure and dependencies.

- [x] T001 Install SQLAlchemy dependency: `pip install sqlalchemy`
- [x] T002 [P] Create `Code/Backend/database.py` for engine and session management
- [x] T003 [P] Create `Code/Backend/models_db.py` based on `data-model.md`

---

## Phase 2: Foundational

**Purpose**: Base persistence services and model mapping.

- [x] T004 Implement `SessionLocal` dependency in `Code/Backend/main.py`
- [x] T005 [P] Create `Code/Backend/services/persistence.py` with base CRUD for `DiscussionArchive`
- [x] T006 Implement mapping between Pydantic entities and SQLAlchemy models

**Checkpoint**: Database is initialized and can store/retrieve simple records.

---

## Phase 3: User Story 1 - Long-term Debate Retrieval (Priority: P1)

**Story Goal**: Persistent storage and retrieval of discussions.
**Independent Test**: Start a debate, restart backend, and verify retrieval via API.

- [x] T007 [US1] Update `POST /api/v1/discussions/start` to persist the new discussion
- [x] T008 [US1] Implement `GET /api/v1/discussions` to list saved archives
- [x] T009 [US1] Implement `GET /api/v1/discussions/{id}` to load archived history
- [x] T010 [P] [US1] Create `HistorySidebar` component in `Code/Frontend/src/components/debate/HistorySidebar.tsx`
- [x] T011 [US1] Integrate `HistorySidebar` into the main `ArenaLayout`

---

## Phase 4: User Story 2 - Insightful Export (Priority: P2)

**Story Goal**: Generate Markdown files from discussion history.
**Independent Test**: Download a `.md` file from a discussion and verify structure.

- [x] T012 [US2] Create `Code/Backend/services/export.py` for Markdown generation logic
- [x] T013 [US2] Implement `GET /api/v1/discussions/{id}/export` endpoint
- [x] T014 [P] [US2] Add "Export" button and download handler to `ArenaLayout`

---

## Phase 5: User Story 3 - Custom Persona Workbench (Priority: P2)

**Story Goal**: Create and reuse custom persona templates.
**Independent Test**: Save a custom persona and select it in the setup flow.

- [x] T015 [US3] Implement CRUD endpoints for `PersonaRecord` (templates)
- [x] T016 [P] [US3] Create `PersonaWorkbench` component in `Code/Frontend/src/components/debate/PersonaWorkbench.tsx`
- [x] T017 [US3] Update `PersonaSelector` to fetch and display saved templates

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T018 Implement "Auto-save" on message receipt to minimize data loss
- [x] T019 Add "Rename/Delete" discussion features to the sidebar
- [ ] T020 Finalize documentation and update `Doc/sphinx/`
- [x] T021 [P] Ensure responsive layout for the new Sidebar on mobile

## Dependencies & Execution Order

1. **Setup (T001-T003)**: Mandatory first step.
2. **Foundational (T004-T006)**: Required for US1.
3. **US1 (P1)**: High priority, enables US2 and US3.
4. **US2 & US3**: Can be worked on in parallel.

## Parallel Opportunities

- T010 (Sidebar UI) can be built while T008 (List API) is in progress using mock data.
- T012 (Export logic) and T015 (Persona CRUD) are independent backend tasks.
