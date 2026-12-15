# BrokerRequest



**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `id` | Да | string |   |
| `started_at` | Да | string |  format: <code>"date-time"</code> |
| `duration_ms` | Да | integer |   |
| `service_id` | Да | string |  format: <code>"uuid"</code> |
| `service_code` | Да | string / null | Текущий код сервиса. Если сервис удалён, возвращается null.  |
| `method` | Да | string |   |
| `request_target` | Да | string / null | Путь и параметры запроса с маскировкой известных секретов. Если адрес скрыт, возвращается null.  |
| `phase` | Да | string |   |
| `outcome` | Да | string |  enum: <code>["upstream","denied","unavailable","transport_error","timeout","client_disconnected"]</code> |
| `http_status` | Да | integer / null |   |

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

[Все схемы](schemas.md) · [HTTP API](index.md)
