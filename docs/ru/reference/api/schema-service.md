# Service



**Тип:** object additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `code` | Да | string |  pattern: <code>"^[a-z][a-z0-9_-]{0,63}$"</code> |
| `name` | Да | string |  minLength: <code>1</code> |
| `description` | Да | string |  minLength: <code>1</code> |
| `delivery` | Да | string |  enum: <code>["direct","broker"]</code> |
| `broker` | Да | [ServiceBroker](schema-servicebroker.md) |   |
| `id` | Да | string |  format: <code>"uuid"</code> |
| `env_names` | Да | array&lt;string&gt; | Имена переменных окружения клиента в алфавитном порядке. uniqueItems: <code>true</code> |

## JSON Schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "code",
    "name",
    "description",
    "delivery",
    "id",
    "env_names",
    "broker"
  ],
  "properties": {
    "code": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_-]{0,63}$"
    },
    "name": {
      "type": "string",
      "minLength": 1
    },
    "description": {
      "type": "string",
      "minLength": 1
    },
    "delivery": {
      "type": "string",
      "enum": [
        "direct",
        "broker"
      ]
    },
    "broker": {
      "$ref": "#/components/schemas/ServiceBroker"
    },
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "env_names": {
      "description": "Sorted client environment variable names.",
      "type": "array",
      "uniqueItems": true,
      "items": {
        "type": "string"
      }
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
