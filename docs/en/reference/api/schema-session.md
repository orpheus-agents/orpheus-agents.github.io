# Session



**Type:** [SessionFields](schema-sessionfields.md) + object

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `allow_multiple_runs` | Yes | boolean | Immutable policy allowing subsequent runs. False means the sandbox is deleted after the first run terminates; session history remains available.  |
| `last_run_created_at` | Yes | string | Creation time of the latest run, not the last activity time. format: <code>"date-time"</code> |
| `usage` | Yes | [Usage](schema-usage.md) |   |
| `phase` | Yes | string / null |   |
| `namespace` | Yes | string / null | Logical integration or workflow name. Opaque identifier, 1–128 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization.  |
| `external_key` | Yes | string / null | Source-qualified external object key; not unique across sessions. Opaque identifier, 1–512 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization.  |
| `active_run_id` | Yes | string / null |   |
| `created_at` | Yes | string |  format: <code>"date-time"</code> |
| `error` | Yes | [Error](schema-error.md) / null |   |
| `id` | Yes | string |  format: <code>"uuid"</code> |
| `last_run_id` | Yes | string |  format: <code>"uuid"</code> |
| `sandbox` | Yes | [SandboxState](schema-sandboxstate.md) |   |
| `status` | Yes | [RunStatus](schema-runstatus.md) |   |
| `configuration` | Yes | [Configuration](schema-configuration.md) |   |
| `final_message` | Yes | [Message](schema-message.md) / null |   |

## JSON Schema

```json
{
  "allOf": [
    {
      "$ref": "#/components/schemas/SessionFields"
    },
    {
      "type": "object",
      "required": [
        "configuration",
        "final_message"
      ],
      "properties": {
        "configuration": {
          "$ref": "#/components/schemas/Configuration"
        },
        "final_message": {
          "anyOf": [
            {
              "$ref": "#/components/schemas/Message"
            },
            {
              "type": "null"
            }
          ]
        }
      }
    }
  ]
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
