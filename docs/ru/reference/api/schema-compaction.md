# Compaction

Завершённое сжатие контекста, которое зарегистрировал харнес. Время соответствует первой регистрации в Orpheus.

**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `id` | Да | string |  format: <code>"uuid"</code> |
| `session_id` | Да | string |  format: <code>"uuid"</code> |
| `run_id` | Да | string |  format: <code>"uuid"</code> |
| `position` | Да | [Position](schema-position.md) / null | Исходная позиция, если она известна. Она может появиться при следующем наблюдении.  |
| `registered_sequence` | Да | string |   |
| `created_at` | Да | string |  format: <code>"date-time"</code> |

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

[Все схемы](schemas.md) · [HTTP API](index.md)
