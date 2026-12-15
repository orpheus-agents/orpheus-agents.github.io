# ToolItem



**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `sort_key` | Да | [HistorySortKey](schema-historysortkey.md) |   |
| `tool_call` | Да | [ToolCall](schema-toolcall.md) |   |
| `type` | Да | string |  const: <code>"tool_call"</code><br>default: <code>"tool_call"</code> |

## JSON Schema

```json
{
  "properties": {
    "sort_key": {
      "$ref": "#/components/schemas/HistorySortKey"
    },
    "tool_call": {
      "$ref": "#/components/schemas/ToolCall"
    },
    "type": {
      "const": "tool_call",
      "default": "tool_call",
      "title": "Type",
      "type": "string"
    }
  },
  "required": [
    "sort_key",
    "tool_call",
    "type"
  ],
  "title": "ToolItem",
  "type": "object"
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
