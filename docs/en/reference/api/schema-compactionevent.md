# CompactionEvent



**Type:** object

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `sort_key` | Yes | [HistorySortKey](schema-historysortkey.md) |   |
| `created_at` | Yes | string |  format: <code>"date-time"</code> |
| `data` | Yes | [Compaction](schema-compaction.md) |   |
| `id` | Yes | string |   |
| `session_id` | Yes | string |  format: <code>"uuid"</code> |
| `type` | Yes | string |  enum: <code>["compaction.updated"]</code> |

## JSON Schema

```json
{
  "properties": {
    "sort_key": {
      "$ref": "#/components/schemas/HistorySortKey"
    },
    "created_at": {
      "format": "date-time",
      "title": "Created At",
      "type": "string"
    },
    "data": {
      "$ref": "#/components/schemas/Compaction"
    },
    "id": {
      "title": "Id",
      "type": "string"
    },
    "session_id": {
      "format": "uuid",
      "title": "Session Id",
      "type": "string"
    },
    "type": {
      "enum": [
        "compaction.updated"
      ],
      "type": "string"
    }
  },
  "required": [
    "sort_key",
    "id",
    "session_id",
    "type",
    "created_at",
    "data"
  ],
  "type": "object"
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
