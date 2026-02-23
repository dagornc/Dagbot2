<!--
Sync Impact Report:
- Version change: 1.0.0 -> 1.1.0
- List of modified principles:
    - IV. Lean & SRP Architecture -> Updated to include Apple Design 2026 Layout Principles
- Added sections: Apple Design 2026 (Liquid Glass) Material System
- Templates requiring updates:
    - .specify/templates/tasks-template.md (✅ updated)
- Follow-up TODOs: Ensure DESIGN.md is referenced in all UI-related tasks.
-->

# DagBot2 Constitution

## Core Principles

### I. Artifact-First Protocol (Source of Truth)
The project follows an Artifact-First approach to guarantee traceability and trust.
- **Planification**: Create `artifacts/plan_[task_name].md` before complex work.
- **Proof of Work**: Proactive evidence (logs, screenshots, output files) is mandatory.
- **Documentation**: Code must be self-documented; no vague "TODOs".

### II. Mandatory MCP & Context7 Usage
Usage of the `context7` MCP server is mandatory before any technical implementation involving external libraries.
- **Research**: Query `context7` for up-to-date documentation.
- **Validation**: Signatures must be verified via MCP, never guessed.
- **Flow**: Intention -> MCP Call (context7) -> Plan Correction -> Code -> Test.

### III. Strict Python Quality & TDD (PEP 8/484)
Maintain high software engineering standards.
- **Style**: PEP 8 (Black), PEP 20 (Zen), PEP 257 (Google Docstrings).
- **Typage Check**: PEP 484 strict typing; `Any` is forbidden (use `TypeVar`, `Generic`, `Protocol`).
- **Tests**: TDD is mandatory using `pytest`. Each module must have `tests/test_[module].py`.

### IV. Lean & SRP Architecture
Apply Lean principles to architectural decisions.
- **Minimize Waste**: No dead code or unnecessary boilerplate.
- **SRP**: Functions < 20 lines; single responsibility.
- **YAGNI**: No premature abstractions.

### V. Security, Confinement & Self-Healing
Ensure a robust and secure execution environment.
- **Scope**: Access restricted to Workspace; no access to global or sensitive directories (e.g., `~/.ssh`).
- **Secrets**: No hardcoded API keys; use `.env`.
- **Resilience**: Autonomous error analysis and correction (up to 10 attempts).

## Technical Stack

- **Backend**: Python ≥ 3.9, LangChain, LangGraph, CrewAI.
- **Frontend**: React, Tailwind CSS, Shadcn/UI, Radix, Pydantic, React Flow.
- **Tools**: Open Source only; Docker and `.venv` mandatory.
- **LLM**: Default provider OpenRouter (Gemini 2.0 Flash).

## UI/UX Design System

- **Stitch MCP**: Use for full UX/UI elaboration and continuous improvement.
- **Aesthetics**: **Apple Design 2026 (Liquid Glass)** theme. Mandates Electric Blue (#007BFF) and Bronze Gold (#D4AF37) palette.
- **Geometry**: Pill-shaped components and generously rounded corners (3xl+).
- **Materials**: Translucent glass layers with heavy backdrop-blur and refractive shadows.
- **Features**: Dark/Light mode and Multilingual support mandatory.
- **Media**: Use high-quality images from Pexels via tool.
- **Source of Truth**: `DESIGN.md` must be followed for all UI generation.

## Governance
The Constitution is the supreme guide for all engineering activities.
- **Organization**: Mandatory 11-directory structure (`Cmd/`, `Code/`, `Config/`, `Doc/`, `Log/`, `Test/`).
- **Compliance**: All code edits and plan generations must align with these principles.

**Version**: 1.1.0 | **Ratified**: 2026-02-16 | **Last Amended**: 2026-02-16
