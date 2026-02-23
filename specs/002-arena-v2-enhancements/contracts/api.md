# API Contracts: Arena V2

## Discussion History

### `GET /api/v1/discussions`
List all saved discussions.
- **Response**: `200 OK`
  ```json
  [
    {
      "id": "uuid",
      "title": "Discussion Title",
      "created_at": "timestamp",
      "is_active": true
    }
  ]
  ```

### `DELETE /api/v1/discussions/{id}`
Delete a saved discussion.

## Export

### `GET /api/v1/discussions/{id}/export`
Download a markdown export of the discussion.
- **Query Params**: `include_summary=true`
- **Response**: `200 OK` with `Content-Type: text/markdown` and `Content-Disposition: attachment`.

## Persona Workbench

### `GET /api/v1/personas/saved`
List all saved custom personas.

### `POST /api/v1/personas/saved`
Save a new custom persona template.
- **Body**: `PersonaRecord` (without ID/discussion_id)

### `DELETE /api/v1/personas/saved/{id}`
Delete a custom persona template.
