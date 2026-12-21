# ServiceBroker



**Type:** object / null additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `auth` | Yes | string |  enum: <code>["bearer","basic","header"]</code> |
| `header` | No | string |  minLength: <code>1</code> |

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

[All schemas](schemas.md) · [HTTP API](index.md)
