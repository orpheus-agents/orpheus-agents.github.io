# ServiceRef



**Тип:** object additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `code` | Да | string |   |
| `id` | Да | string / null | UUID записи при приёме запроса, если запись сохранилась. format: <code>"uuid"</code> |

## JSON Schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "code",
    "id"
  ],
  "properties": {
    "code": {
      "type": "string"
    },
    "id": {
      "type": [
        "string",
        "null"
      ],
      "format": "uuid",
      "description": "Catalog ID at admission if still available."
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
