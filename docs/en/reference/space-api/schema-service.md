# Service



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `id` | Yes | string |  format: <code>"uuid"</code> |
| `code` | Yes | string |  pattern: <code>"^[a-z][a-z0-9_-]{0,63}$"</code> |
| `name` | Yes | string |   |
| `description` | Yes | string |   |
| `env_names` | Yes | array&lt;string&gt; | Sorted destination variable names supplied by this service to the client. uniqueItems: <code>true</code> |

## OpenAPI schema 3.0.3 {#json-schema}

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "id",
    "code",
    "name",
    "description",
    "env_names"
  ],
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid"
    },
    "code": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_-]{0,63}$"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "env_names": {
      "type": "array",
      "uniqueItems": true,
      "items": {
        "type": "string"
      },
      "description": "Sorted destination variable names supplied by this service to the client."
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
