# Research: Arena V2 Technical Decisions

## Decision 1: Persistent Storage
**Chosen Strategy**: SQLAlchemy with SQLite.
**Rationale**: 
- **Lightweight**: No separate database server required, fits the "local first" requirement.
- **Relational**: `Discussions`, `Personas`, and `Messages` have clear relational properties.
- **Scalable**: Easy to migrate to PostgreSQL if the user ever needs a production deployment.
**Alternatives Considered**: 
- **JSON files**: Rejected due to concurrency issues and lack of efficient querying for "Recent Discussions".
- **MongoDB**: Rejected to keep dependencies minimal and strictly relational as per spec.

## Decision 2: Export Mechanism
**Chosen Strategy**: Server-side Markdown generation.
**Rationale**: 
- **Simplicity**: Markdown is the native language of LLM outputs.
- **Versatility**: Easily converted to PDF or HTML by the user or future features.
- **Efficiency**: Low overhead for the backend.
**Alternatives Considered**: 
- **ReportLab (PDF)**: Rejected for MVP due to high complexity in styling. MD is better for "Content Creators" who like to tweak the text.

## Decision 3: Persona Reusability
**Chosen Strategy**: `SavedPersona` templates in the DB.
**Rationale**: Allows users to "Clone" a template into a session `Persona`, keeping the original intact.
**Alternatives Considered**: Hardcoded JSON updates. Rejected as it doesn't allow user-specific persistence without restarts.
