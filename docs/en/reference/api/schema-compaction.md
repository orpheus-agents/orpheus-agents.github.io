# Compaction

Completed context compaction observed by the harness. The timestamp is the first registration in Orpheus.

**Type:** object

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `id` | Yes | string |  format: <code>"uuid"</code> |
| `session_id` | Yes | string |  format: <code>"uuid"</code> |
| `run_id` | Yes | string |  format: <code>"uuid"</code> |
| `position` | Yes | [Position](schema-position.md) / null | Native position when known. A later observation may supply a missing position.  |
| `registered_sequence` | Yes | string |   |
| `created_at` | Yes | string |  format: <code>"date-time"</code> |

## JSON Schema

```json
{
  "description": "Completed context compaction observed by the harness. The timestamp is the first registration in Orpheus.",
  "type": "object",
  "required": [
    "id",
    "session_id",
    "run_id",
    "position",
    "registered_sequence",
    "created_at"
  ],
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "session_id": {
      "type": "string",
      "format": "uuid"
    },
    "run_id": {
      "type": "string",
      "format": "uuid"
    },
    "position": {
      "description": "Native position when known. A later observation may supply a missing position.",
      "anyOf": [
        {
          "$ref": "#/components/schemas/Position"
        },
        {
          "type": "null"
        }
      ]
    },
    "registered_sequence": {
      "type": "string"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
