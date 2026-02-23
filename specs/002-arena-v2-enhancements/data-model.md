# Data Model: Arena V2

## Entities

### `DiscussionArchive`
A persistent record of a debate.
- `id`: UUID (Primary Key)
- `title`: String
- `primer`: Text
- `created_at`: DateTime
- `updated_at`: DateTime
- `is_active`: Boolean

### `PersonaRecord`
A persona attached to a specific discussion or saved as a template.
- `id`: UUID (Primary Key)
- `name`: String
- `role`: String
- `description`: Text
- `avatar_url`: String
- `llm_config_json`: Text (JSON blob of parameters)
- `is_template`: Boolean (If True, it's a reusable workbench persona)
- `discussion_id`: UUID (Foreign Key, Nullable if template)

### `MessageRecord`
A turn in the conversation.
- `id`: Integer (Auto-increment)
- `discussion_id`: UUID (Foreign Key)
- `persona_id`: UUID (Foreign Key)
- `content`: Text
- `role`: String (assistant/user/system/orchestrator)
- `timestamp`: DateTime

## Relationships
- A `DiscussionArchive` has many `PersonaRecord` entries (participants).
- A `DiscussionArchive` has many `MessageRecord` entries (transcript).
- A `PersonaRecord` can exist independently if `is_template` is True.
