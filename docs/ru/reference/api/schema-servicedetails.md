# ServiceDetails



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
| `endpoint` | Да | string |  minLength: <code>1</code> |
| `environment` | Да | object |  additionalProperties: <code>{"oneOf":[{"type":"string"},{"type":"object","additionalProperties":false,"required":["from"],"properties":{"from":{"type":"string","enum":["endpoint","endpoint.host"]}}}]}</code> |
| `credentials` | Да | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |
| `created_at` | Да | string |  format: <code>"date-time"</code> |
| `updated_at` | Да | string |  format: <code>"date-time"</code> |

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
    "broker",
    "endpoint",
    "environment",
    "credentials",
    "created_at",
    "updated_at"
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
    },
    "endpoint": {
      "type": "string",
      "minLength": 1
    },
    "environment": {
      "type": "object",
      "minProperties": 1,
      "additionalProperties": {
        "oneOf": [
          {
            "type": "string"
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "from"
            ],
            "properties": {
              "from": {
                "type": "string",
                "enum": [
                  "endpoint",
                  "endpoint.host"
                ]
              }
            }
          }
        ]
      }
    },
    "credentials": {
      "type": "object",
      "additionalProperties": {
        "type": "string",
        "minLength": 1
      }
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
