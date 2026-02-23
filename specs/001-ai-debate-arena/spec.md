# Feature Specification: AI Debate Arena

**Feature Branch**: `001-ai-debate-arena`  
**Created**: 2026-02-16  
**Status**: Draft  
**Input**: AI Debate application with multi-persona LLM support, orchestrator roles, and Apple-inspired responsive UI.

## Summary
A high-end, responsive web application designed for multi-persona AI debates. The system allows users to configure multiple AI participants, each with distinct roles, providers, and models. An optional AI orchestrator manages the flow, while human intervention is supported. The platform adheres to Apple 2026 design standards, featuring glassmorphism, fluid animations, and a focus on cognitive load reduction.

## User Scenarios & Testing

### User Story 1 - Setting up a Complex Multi-Persona Debate (Priority: P1)
**As a** researcher or curious user,  
**I want to** configure a debate between multiple AI personas (e.g., Einstein, Newton, and a Skeptic) with a specific primer question,  
**So that** I can observe their interaction and emerging insights.

**Why this priority**: Core functionality of the application. Everything else builds on the ability to start a discussion.
**Independent Test**: Can be verified by filling out the setup form and reaching the "Arena" view where personas are initialized.

**Acceptance Scenarios**:
1. **Given** the home screen, **When** I click "New Discussion", **Then** I am guided through selecting the number of personas and participant types.
2. **Given** the persona configuration step, **When** I assign "Einstein" the role of "Physicist" with a specific description, **Then** the application persists these settings for the session.
3. **Given** all settings are complete, **When** I provide a primer question ("What is the nature of time?"), **Then** the discussion begins with the relevant persona or orchestrator responding.

### User Story 2 - Managing Multi-Provider LLM Configurations (Priority: P2)
**As a** power user,  
**I want to** assign different LLM providers (OpenAI, OpenRouter, Mistral) to each persona,  
**So that** I can test how different model behaviors affect the debate.

**Why this priority**: Differentiates the product by allowing cross-model/provider comparison.
**Independent Test**: Verified by checking the API calls (or logs) to confirm distinct keys/URLs are used for different personas.

**Acceptance Scenarios**:
1. **Given** the persona detail configuration, **When** I select "OpenRouter" for Persona A and "OpenAI" for Persona B, **Then** both configurations are independent and editable.
2. **Given** a provider requires specific options (e.g., temperature), **When** I adjust the slider or input field, **Then** the value is correctly passed to the backend during the debate.

### User Story 3 - Orchestrator and Human Participation (Priority: P2)
**As a** moderator,  
**I want to** add an orchestrator to manage the flow and intervene personally when needed,  
**So that** the discussion stays focused and I can steer it.

**Why this priority**: Required for structured debates and user engagement.
**Independent Test**: Verified by starting a debate with an orchestrator and checking if they correctly "pass the baton" to other personas.

**Acceptance Scenarios**:
1. **Given** an active debate with an orchestrator, **When** a persona finishes speaking, **Then** the orchestrator summarizes or selects the next speaker.
2. **Given** any point in the discussion, **When** I click the "Human Intervention" button, **Then** I can type and send a message that all AI personas will see and consider.

## Requirements

### Functional Requirements
- **FR-001**: System MUST support a variable number of AI personas (minimum 2).
- **FR-002**: System MUST allow adding an "Orchestrator" role with predefined logic: transition management, summarization, and conclusion.
- **FR-003**: System MUST provide a guided setup flow for new discussions (Number of participants -> Persona roles -> LLM settings -> Primer question).
- **FR-004**: System MUST allow configuring Provider (URL, API Key variable) and Model (Model ID) independently for each persona.
- **FR-005**: System MUST support LLM options: temperature, top_p, and provider-specific flags.
- **FR-006**: System MUST persist conversation history for the duration of the session and allow revisiting previous discussions.
- **FR-007**: System MUST implement a "Human Intervention" mode where the human can stop the flow and speak.
- **FR-008**: System MUST ensure personas analyze the *entire* preceding conversation before generating a response.
- **FR-009**: AI Personas MUST be able to act autonomously (without orchestrator) by selecting the most relevant respondent based on context.

### Non-Functional Requirements
- **NFR-001**: UI MUST follow Apple 2026 design language (Premium, Glassmorphism, Micro-animations).
- **NFR-002**: UI MUST be responsive (Mobile, Tablet, Desktop).
- **NFR-003**: System MUST support Light/Dark mode and Multilingual (English/French/Spanish minimum).
- **NFR-004**: System MUST minimize cognitive load through progressive disclosure during setup.

### Key Entities
- **Discussion**: Root entity containing the persona list, orchestrator flag, primer question, and history.
- **Persona**: AI or Human participant. AI personas have linked `LLMConfig`.
- **LLMConfig**: Provider info (base_url, api_key_ref), model ID, and parameters (temp, top_p).
- **Message**: A single turn in the interaction, attributed to a persona.

## Success Criteria

### Measurable Outcomes
- **SC-001**: Users can complete a 3-persona setup with different providers in under 90 seconds.
- **SC-002**: The UI scores >90% on standard accessibility and responsive design benchmarks.
- **SC-003**: 100% of messages are correctly attributed to their respective configured models (verified by backend logs).
- **SC-004**: Orchestrator correctly summarizes the discussion 100% of the time when triggered.

## Assumptions
- **Assumption 1**: API Keys for different providers are pre-configured in `.env` or provided at runtime.
- **Assumption 2**: The backend handles the state of the conversation and the distribution of tasks between models.
- **Assumption 3**: "Most relevant persona" selection is handled by an LLM-based evaluator or a predefined priority queue if no orchestrator exists.

## Edge Cases
- **EC-001**: Handling API timeouts or rate limits gracefully (showing user-friendly retries).
- **EC-002**: Handling "Context Window" limits by summarizing the history when it exceeds tokens.
- **EC-003**: Preventing "Infinite Loops" where two LLMs just agree with each other forever.
