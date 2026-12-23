# Services



**Тип:** object additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `items` | Да | array&lt;[Service](schema-service.md)&gt; |   |
| `next_cursor` | Да | string / null |   |
| `prev_cursor` | Да | string / null |   |

## Схема OpenAPI 3.0.3 {#json-schema}

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "items",
    "next_cursor",
    "prev_cursor"
  ],
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/Service"
      }
    },
    "next_cursor": {
      "type": "string",
      "nullable": true
    },
    "prev_cursor": {
      "type": "string",
      "nullable": true
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
