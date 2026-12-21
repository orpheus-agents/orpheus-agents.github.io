# ServiceRef



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `code` | Yes | string |   |
| `id` | Yes | string / null | Catalog ID at admission if still available. format: <code>"uuid"</code> |

## JSON Schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "code",
    "id"
  ],
  "properties": {
    "code": {
      "type": "string"
    },
    "id": {
      "type": [
        "string",
        "null"
      ],
      "format": "uuid",
      "description": "Catalog ID at admission if still available."
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
