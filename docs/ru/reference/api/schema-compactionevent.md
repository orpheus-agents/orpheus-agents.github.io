# CompactionEvent



**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `sort_key` | Да | [HistorySortKey](schema-historysortkey.md) |   |
| `created_at` | Да | string |  format: <code>"date-time"</code> |
| `data` | Да | [Compaction](schema-compaction.md) |   |
| `id` | Да | string |   |
| `session_id` | Да | string |  format: <code>"uuid"</code> |
| `type` | Да | string |  enum: <code>["compaction.updated"]</code> |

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

[Все схемы](schemas.md) · [HTTP API](index.md)
