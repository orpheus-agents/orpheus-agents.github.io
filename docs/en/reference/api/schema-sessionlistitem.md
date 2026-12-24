# SessionListItem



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
| `configuration` | Yes | [SessionListConfiguration](schema-sessionlistconfiguration.md) |   |
| `final_message` | No | [Message](schema-message.md) / null | Omitted only when excluded. Null when the latest run has no final message.  |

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
        "configuration"
      ],
      "properties": {
        "configuration": {
          "$ref": "#/components/schemas/SessionListConfiguration"
        },
        "final_message": {
          "description": "Omitted only when excluded. Null when the latest run has no final message.",
          "anyOf": [
            {
              "$ref": "#/components/schemas/Message"
            },
            {
              "type": "null"
            }
          ],
          "x-go-type": "nullable.Nullable[Message]",
          "x-go-type-import": {
            "path": "github.com/oapi-codegen/nullable"
          },
          "x-go-type-skip-optional-pointer": true
        }
      }
    }
  ]
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
