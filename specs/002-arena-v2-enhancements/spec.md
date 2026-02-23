# Feature Specification: Arena V2 Enhancements

**Feature Branch**: `002-arena-v2-enhancements`  
**Created**: 2026-02-16  
**Status**: Draft  
**Input**: User description: "Améliorer la solution Arena avec des fonctionnalités avancées (Historique persistant, Export de débats, et Personnalisation poussée des personas)"

## Summary
The Arena V2 update transforms the AI Debate Arena from a session-based experiment into a persistent platform. It focuses on long-term value by allowing users to save their discussions, export insights for external use, and build a library of custom AI personas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Long-term Debate Retrieval (Priority: P1)

**As a** student or researcher,  
**I want to** return to a debate I started yesterday and see all its progress,  
**So that** I can continue the investigation or share the link with colleagues.

**Why this priority**: Fundamental for any productivity tool; transforms the app from a toy into a real research assistant.

**Independent Test**: Can be tested by starting a debate, restarting the backend/frontend, and verifying the debate still appears in a "Library" or "Recent" view.

**Acceptance Scenarios**:

1. **Given** I have completed or paused a debate, **When** I refresh the page or return later, **Then** I see the debate listed in my "Recent Debates" sidebar.
2. **Given** a past debate from the list, **When** I click on it, **Then** the full message history and persona configurations are restored correctly.

---

### User Story 2 - Insightful Export (Priority: P2)

**As a** content creator,  
**I want to** export the highlights of an AI debate into a polished Markdown or PDF file,  
**So that** I can include it in a newsletter or report without manual formatting.

**Why this priority**: High value for users who want to use the AI outputs elsewhere.

**Independent Test**: Can be tested by clicking an "Export" button and verifying the downloaded file contains the debate transcript and a summary.

**Acceptance Scenarios**:

1. **Given** a finished or active debate, **When** I click "Export to Markdown", **Then** a `.md` file is generated containing the title, personas, and full transcript.
2. **Given** the export process, **When** I select "Include AI Summary", **Then** the file includes an orchestrator-generated summary at the top.

---

### User Story 3 - Custom Persona Workbench (Priority: P2)

**As a** power user,  
**I want to** create a custom persona with a highly specific system prompt and save it for future use,  
**So that** I don't have to redefine my "Skeptical Philosopher" every time I start a new arena.

**Why this priority**: Encourages reuse and allows users to "tune" their arena experience.

**Independent Test**: Can be tested by creating a custom persona in a new "Persona Editor" and then selecting it in the "New Debate" flow.

**Acceptance Scenarios**:

1. **Given** the "Persona Library", **When** I click "Create Custom", **Then** I can define name, role, background, and default LLM settings.
2. **Given** a saved custom persona, **When** I start a new debate, **Then** my custom persona appears alongside the templates.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST persist `Discussion` and `Persona` entities to a persistent storage (Relational Database).
- **FR-002**: System MUST provide a "Recent Discussions" sidebar or dashboard for retrieval.
- **FR-003**: System MUST include a "Persona Manager" to CRUD (Create, Read, Update, Delete) custom personas.
- **FR-004**: System MUST support exporting a discussion transcript in Markdown format.
- **FR-005**: System MUST allow users to rename or delete existing discussions.
- **FR-006**: System MUST persist the specific LLM parameters (model, temperature) used for each persona in a saved debate.

### Key Entities *(include if feature involves data)*

- **SavedPersona**: A reusable persona template created by the user (Distinct from the session-based `Persona`).
- **DiscussionArchive**: A persistent record of a completed or active debate.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of discussions are successfully recovered after a full system restart.
- **SC-002**: Users can initiate an export and receive a complete file in under 3 seconds for a standard 20-turn debate.
- **SC-003**: Users can create and save a new custom persona in under 45 seconds using the interactive workbench.
- **SC-004**: The system maintains 100% data integrity for saved discussions across session restarts.
