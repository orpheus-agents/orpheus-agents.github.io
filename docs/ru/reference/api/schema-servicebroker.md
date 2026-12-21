# ServiceBroker



**Тип:** object / null additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `auth` | Да | string |  enum: <code>["bearer","basic","header"]</code> |
| `header` | Нет | string |  minLength: <code>1</code> |

## JSON Schema

```json
{
  "type": [
    "object",
    "null"
  ],
  "additionalProperties": false,
  "required": [
    "auth"
  ],
  "properties": {
    "auth": {
      "type": "string",
      "enum": [
        "bearer",
        "basic",
        "header"
      ]
    },
    "header": {
      "type": "string",
      "minLength": 1
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
