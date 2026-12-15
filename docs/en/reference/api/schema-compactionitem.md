# CompactionItem



**Type:** object

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `sort_key` | Yes | [HistorySortKey](schema-historysortkey.md) |   |
| `compaction` | Yes | [Compaction](schema-compaction.md) |   |
| `type` | Yes | string |  const: <code>"compaction"</code><br>default: <code>"compaction"</code> |

## JSON Schema

```json
{
  "properties": {
    "sort_key": {
      "$ref": "#/components/schemas/HistorySortKey"
    },
    "compaction": {
      "$ref": "#/components/schemas/Compaction"
    },
    "type": {
      "const": "compaction",
      "default": "compaction",
      "title": "Type",
      "type": "string"
    }
  },
  "required": [
    "sort_key",
    "compaction",
    "type"
  ],
  "title": "CompactionItem",
  "type": "object"
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
