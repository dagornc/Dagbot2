# Implementation Plan: Arena V2 Enhancements

**Branch**: `002-arena-v2-enhancements` | **Date**: 2026-02-16 | **Spec**: [spec.md](spec.md)

## Summary
Transform the AI Debate Arena into a persistent platform. We will implement SQLite-based storage for discussions and personas, add a robust export system (Markdown), and provide a workbench for creating and saving custom AI personas.

## Technical Context

**Language/Version**: Python 3.9+, TypeScript (React)
**Primary Dependencies**: FastAPI, SQLAlchemy, Pydantic, Framer Motion
**Storage**: SQLite (via SQLAlchemy)
**Testing**: pytest (backend), Vitest (frontend)
**Target Platform**: Web (Responsive)
**Project Type**: Web App (Vite + FastAPI)
**Performance Goals**: < 100ms for retrieval of discussion lists, < 3s for export generation.
**Constraints**: Local-first, stateless scaling potential.
**Scale/Scope**: Support for hundreds of saved discussions and personas.

## Project Structure

### Documentation (this feature)

```text
specs/002-arena-v2-enhancements/
├── plan.md              # This file
├── research.md          # Technical decisions and rationale
├── data-model.md        # DB Schema and Entity relationships
├── quickstart.md        # Integration scenarios and demo guide
├── checklists/          # Quality validation items
└── tasks.md             # Actionable task list
```

### Source Code

```text
# Source architecture additions
Code/Backend/
├── database.py         # SQLAlchemy engine and session setup
├── models_db.py        # Database models (SQLAlchemy)
├── services/
│   ├── persistence.py  # CRUD services for discussions/personas
│   └── export.py       # Markdown export logic
Code/Frontend/src/
├── components/debate/
│   ├── HistorySidebar.tsx  # New sidebar for recent debates
│   └── PersonaWorkbench.tsx # Dedicated editor for custom personas
```

## Verification Plan

### Automated Tests
- `pytest Code/Backend/test_persistence.py`: Verify CRUD operations for Discussions and Personas.
- `pytest Code/Backend/test_export.py`: Verify Markdown generation from discussion history.

### Manual Verification
1. Start a debate, refresh the browser, and ensure the debate is listed in the Sidebar.
2. Click "Export" and verify a `.md` file starts downloading with correct content.
3. Create a custom persona in the Workbench, save it, and verify it appears in the "New Debate" dropdown.
