# Event



**Type:** [RunEvent](schema-runevent.md) / [CompactionEvent](schema-compactionevent.md) / [MessageEvent](schema-messageevent.md) / [ToolCallEvent](schema-toolcallevent.md) / [SandboxEvent](schema-sandboxevent.md)

## JSON Schema

```json
{
  "discriminator": {
    "mapping": {
      "compaction.updated": "#/components/schemas/CompactionEvent",
      "message.updated": "#/components/schemas/MessageEvent",
      "run.updated": "#/components/schemas/RunEvent",
      "sandbox.updated": "#/components/schemas/SandboxEvent",
      "tool_call.updated": "#/components/schemas/ToolCallEvent"
    },
    "propertyName": "type"
  },
  "oneOf": [
    {
      "$ref": "#/components/schemas/RunEvent"
    },
    {
      "$ref": "#/components/schemas/CompactionEvent"
    },
    {
      "$ref": "#/components/schemas/MessageEvent"
    },
    {
      "$ref": "#/components/schemas/ToolCallEvent"
    },
    {
      "$ref": "#/components/schemas/SandboxEvent"
    }
  ]
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
