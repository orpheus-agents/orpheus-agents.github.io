# CreateService



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `code` | Yes | string |  pattern: <code>"^[a-z][a-z0-9_-]{0,63}$"</code> |
| `name` | Yes | string |  minLength: <code>1</code> |
| `description` | Yes | string |  minLength: <code>1</code> |
| `delivery` | Yes | string |  enum: <code>["direct","broker"]</code> |
| `broker` | No | [ServiceBroker](schema-servicebroker.md) |   |
| `endpoint` | Yes | string |  minLength: <code>1</code> |
| `environment` | Yes | object |  additionalProperties: <code>{"oneOf":[{"type":"string"},{"type":"object","additionalProperties":false,"required":["from"],"properties":{"from":{"type":"string","enum":["endpoint","endpoint.host"]}}}]}</code> |
| `credentials` | No | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |
| `secrets` | No | object |  additionalProperties: <code>{"type":"string","minLength":1}</code> |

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
    "endpoint",
    "environment"
  ],
  "x-go-type": "json.RawMessage",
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

[All schemas](schemas.md) · [HTTP API](index.md)
