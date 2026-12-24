# SessionListConfiguration



**Тип:** object additionalProperties: <code>false</code>

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `agent` | Да | object |  additionalProperties: <code>false</code> |
| `sandbox` | Да | [SandboxConfiguration](schema-sandboxconfiguration.md) |   |
| `limits` | Да | [Limits](schema-limits.md) |   |
| `hooks` | Нет | [HooksConfiguration](schema-hooksconfiguration.md) |   |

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

[Все схемы](schemas.md) · [HTTP API](index.md)
