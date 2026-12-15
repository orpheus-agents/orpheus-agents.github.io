# BrokerRequest



**Type:** object

| Field | Required | Type | Description and constraints |
| --- | --- | --- | --- |
| `id` | Yes | string |   |
| `started_at` | Yes | string |  format: <code>"date-time"</code> |
| `duration_ms` | Yes | integer |   |
| `service_id` | Yes | string |  format: <code>"uuid"</code> |
| `service_code` | Yes | string / null | Current service code, null if removed.  |
| `method` | Yes | string |   |
| `request_target` | Yes | string / null | Redacted path and query for display, null when withheld.  |
| `phase` | Yes | string |   |
| `outcome` | Yes | string |  enum: <code>["upstream","denied","unavailable","transport_error","timeout","client_disconnected"]</code> |
| `http_status` | Yes | integer / null |   |

## JSON Schema

```json
{
  "type": "object",
  "required": [
    "id",
    "started_at",
    "duration_ms",
    "service_id",
    "service_code",
    "method",
    "request_target",
    "phase",
    "outcome",
    "http_status"
  ],
  "properties": {
    "id": {
      "type": "string"
    },
    "started_at": {
      "type": "string",
      "format": "date-time"
    },
    "duration_ms": {
      "type": "integer"
    },
    "service_id": {
      "type": "string",
      "format": "uuid"
    },
    "service_code": {
      "description": "Current service code, null if removed.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ]
    },
    "method": {
      "type": "string"
    },
    "request_target": {
      "description": "Redacted path and query for display, null when withheld.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ]
    },
    "phase": {
      "type": "string"
    },
    "outcome": {
      "type": "string",
      "enum": [
        "upstream",
        "denied",
        "unavailable",
        "transport_error",
        "timeout",
        "client_disconnected"
      ]
    },
    "http_status": {
      "anyOf": [
        {
          "type": "integer"
        },
        {
          "type": "null"
        }
      ]
    }
  }
}
```

[All schemas](schemas.md) · [HTTP API](index.md)
