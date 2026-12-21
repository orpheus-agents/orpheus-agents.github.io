# UpdateService



**Тип:** object additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `name` | Нет | string |  minLength: <code>1</code> |
| `description` | Нет | string |  minLength: <code>1</code> |
| `delivery` | Нет | string |  enum: <code>["direct","broker"]</code> |
| `broker` | Нет | [ServiceBroker](schema-servicebroker.md) |   |
| `endpoint` | Нет | string |  minLength: <code>1</code> |
| `environment` | Нет | object |  additionalProperties: <code>{"oneOf":[{"type":"string"},{"type":"object","additionalProperties":false,"required":["from"],"properties":{"from":{"type":"string","enum":["endpoint","endpoint.host"]}}}]}</code> |
| `credentials` | Нет | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |
| `secrets` | Нет | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |

## JSON Schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "minProperties": 1,
  "x-go-type": "json.RawMessage",
  "properties": {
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
    "secrets": {
      "type": "object",
      "writeOnly": true,
      "additionalProperties": {
        "type": "string",
        "minLength": 1
      }
    }
  }
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
