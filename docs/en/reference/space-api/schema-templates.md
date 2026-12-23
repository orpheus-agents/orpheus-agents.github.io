# Templates



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `next_cursor` | Yes | string / null |   |
| `prev_cursor` | Yes | string / null |   |
| `items` | Yes | array&lt;[Template](schema-template.md)&gt; |   |

## OpenAPI schema 3.0.3 {#json-schema}

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "items",
    "next_cursor",
    "prev_cursor"
  ],
  "properties": {
    "next_cursor": {
      "type": "string",
      "nullable": true
    },
    "prev_cursor": {
      "type": "string",
      "nullable": true
    },
    "items": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/Template"
      }
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
