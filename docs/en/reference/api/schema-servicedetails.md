# ServiceDetails



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `code` | Yes | string |  pattern: <code>"^[a-z][a-z0-9_-]{0,63}$"</code> |
| `name` | Yes | string |  minLength: <code>1</code> |
| `description` | Yes | string |  minLength: <code>1</code> |
| `delivery` | Yes | string |  enum: <code>["direct","broker"]</code> |
| `broker` | Yes | [ServiceBroker](schema-servicebroker.md) |   |
| `id` | Yes | string |  format: <code>"uuid"</code> |
| `env_names` | Yes | array&lt;string&gt; | Sorted client environment variable names. uniqueItems: <code>true</code> |
| `endpoint` | Yes | string |  minLength: <code>1</code> |
| `environment` | Yes | object |  additionalProperties: <code>{"oneOf":[{"type":"string"},{"type":"object","additionalProperties":false,"required":["from"],"properties":{"from":{"type":"string","enum":["endpoint","endpoint.host"]}}}]}</code> |
| `credentials` | Yes | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |
| `created_at` | Yes | string |  format: <code>"date-time"</code> |
| `updated_at` | Yes | string |  format: <code>"date-time"</code> |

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

[All schemas](schemas.md) · [HTTP API](index.md)
