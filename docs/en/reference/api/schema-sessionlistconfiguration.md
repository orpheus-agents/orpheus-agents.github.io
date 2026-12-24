# SessionListConfiguration



**Type:** object additionalProperties: <code>false</code>

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `agent` | Yes | object |  additionalProperties: <code>false</code> |
| `sandbox` | Yes | [SandboxConfiguration](schema-sandboxconfiguration.md) |   |
| `limits` | Yes | [Limits](schema-limits.md) |   |
| `hooks` | No | [HooksConfiguration](schema-hooksconfiguration.md) |   |

## JSON Schema

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "agent",
    "sandbox",
    "limits"
  ],
  "properties": {
    "agent": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "profile",
        "model"
      ],
      "properties": {
        "profile": {
          "type": "string"
        },
        "model": {
          "type": "string"
        },
        "opencode": {
          "$ref": "#/components/schemas/OpenCodeProfile"
        },
        "instructions": {
          "type": "string"
        }
      }
    },
    "sandbox": {
      "$ref": "#/components/schemas/SandboxConfiguration"
    },
    "limits": {
      "$ref": "#/components/schemas/Limits"
    },
    "hooks": {
      "$ref": "#/components/schemas/HooksConfiguration"
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
