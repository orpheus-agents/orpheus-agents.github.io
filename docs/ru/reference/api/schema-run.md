# Run



**Тип:** object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `usage` | Да | [Usage](schema-usage.md) |   |
| `phase` | Да | string / null |   |
| `agent_status` | Да | string / null |   |
| `agent_error` | Да | [Error](schema-error.md) / null |   |
| `hooks` | Да | array&lt;[HookResult](schema-hookresult.md)&gt; |   |
| `harness_env_names` | Да | array&lt;string&gt; / null | Отсортированные имена ENV, переданных процессу агента, который обслуживает запуск. До подключения к процессу или при отсутствии данных возвращается null.  |
| `env_names` | Да | array&lt;string&gt; | Отсортированные имена явных переменных запуска. Значения не возвращаются.  |
| `services` | Да | array&lt;[ServiceRef](schema-serviceref.md)&gt; |   |
| `env_from` | Да | array&lt;string&gt; | Отсортированные имена ENV worker, явно запрошенных для этого запуска.  |
| `input_fingerprint` | Да | string / null | Версия входных данных при приёме запуска. От 1 до 256 байт UTF-8. NUL и строки только из пробелов запрещены. Точное сравнение.  |
| `cancel_requested_at` | Да | string / null |   |
| `created_at` | Да | string |  format: <code>"date-time"</code> |
| `deadline_at` | Да | string / null |   |
| `error` | Да | [Error](schema-error.md) / null |   |
| `execution_started_at` | Да | string / null |   |
| `final_message` | Да | [Message](schema-message.md) / null |   |
| `finished_at` | Да | string / null |   |
| `id` | Да | string |  format: <code>"uuid"</code> |
| `number` | Да | integer |   |
| `observation` | Да | string / null |   |
| `session_id` | Да | string |  format: <code>"uuid"</code> |
| `status` | Да | [RunStatus](schema-runstatus.md) |   |
| `stop_method` | Да | string / null | Способ отмены. Значение null означает, что способ ещё не записан или запуск отменён до первой попытки отправки задачи. При принудительной отмене Orpheus может начать удаление недоступной песочницы, пока процесс в ней ещё работает. Её статус меняется с deleting на deleted, когда AgentBox подтверждает удаление или отсутствие песочницы.  |
| `stop_reason` | Да | string / null |   |

## JSON Schema

```json
{
  "properties": {
    "usage": {
      "$ref": "#/components/schemas/Usage"
    },
    "phase": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "preparation",
            "after_create",
            "before_run",
            "agent",
            "after_run"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "agent_status": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "completed",
            "failed",
            "cancelled"
          ]
        },
        {
          "type": "null"
        }
      ]
    },
    "agent_error": {
      "anyOf": [
        {
          "$ref": "#/components/schemas/Error"
        },
        {
          "type": "null"
        }
      ]
    },
    "hooks": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/HookResult"
      }
    },
    "harness_env_names": {
      "description": "Sorted names passed by Orpheus at launch of the harness used by this run. Null if unknown, including before attachment.",
      "anyOf": [
        {
          "type": "array",
          "uniqueItems": true,
          "items": {
            "type": "string"
          }
        },
        {
          "type": "null"
        }
      ]
    },
    "env_names": {
      "description": "Sorted names of explicit variables supplied for this run; values are never returned.",
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "services": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/ServiceRef"
      }
    },
    "env_from": {
      "description": "Sorted worker variable names explicitly requested for this run.",
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "input_fingerprint": {
      "description": "Input snapshot version supplied when the run was accepted. Opaque identifier, 1–256 UTF-8 bytes; no NUL or whitespace-only value. Compared exactly, without normalization.",
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ]
    },
    "cancel_requested_at": {
      "anyOf": [
        {
          "format": "date-time",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Cancel Requested At"
    },
    "created_at": {
      "format": "date-time",
      "title": "Created At",
      "type": "string"
    },
    "deadline_at": {
      "anyOf": [
        {
          "format": "date-time",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Deadline At"
    },
    "error": {
      "anyOf": [
        {
          "$ref": "#/components/schemas/Error"
        },
        {
          "type": "null"
        }
      ]
    },
    "execution_started_at": {
      "anyOf": [
        {
          "format": "date-time",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Execution Started At"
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
    },
    "finished_at": {
      "anyOf": [
        {
          "format": "date-time",
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Finished At"
    },
    "id": {
      "format": "uuid",
      "title": "Id",
      "type": "string"
    },
    "number": {
      "title": "Number",
      "type": "integer"
    },
    "observation": {
      "anyOf": [
        {
          "enum": [
            "attached",
            "reconnecting",
            "uncertain"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Observation"
    },
    "session_id": {
      "format": "uuid",
      "title": "Session Id",
      "type": "string"
    },
    "status": {
      "$ref": "#/components/schemas/RunStatus"
    },
    "stop_method": {
      "description": "Cancellation method. Null before a method is recorded or when cancelled before the first dispatch attempt. Forced cancellation may retire an unresponsive sandbox while its process is still running. In that case the sandbox moves from deleting to deleted once AgentBox confirms deletion or absence.",
      "anyOf": [
        {
          "enum": [
            "graceful",
            "forced"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Stop Method"
    },
    "stop_reason": {
      "anyOf": [
        {
          "enum": [
            "user_request",
            "run_timeout",
            "token_limit"
          ],
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Stop Reason"
    }
  },
  "required": [
    "usage",
    "phase",
    "agent_status",
    "agent_error",
    "hooks",
    "input_fingerprint",
    "env_names",
    "harness_env_names",
    "env_from",
    "services",
    "id",
    "session_id",
    "number",
    "status",
    "observation",
    "created_at",
    "execution_started_at",
    "deadline_at",
    "finished_at",
    "cancel_requested_at",
    "stop_reason",
    "stop_method",
    "final_message",
    "error"
  ],
  "title": "Run",
  "type": "object"
}
```

[Все схемы](schemas.md) · [HTTP API](index.md)
