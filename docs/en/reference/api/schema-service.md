# Service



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

[All schemas](schemas.md) · [HTTP API](index.md)
