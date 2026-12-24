# SessionListItem



**Тип:** [SessionFields](schema-sessionfields.md) + object

| Поле | Обязательное | Тип | Описание и ограничения |
| --- | --- | --- | --- |
| `allow_multiple_runs` | Да | boolean | Неизменяемый режим сессии, разрешающий следующие запуски. При false песочница удаляется после завершения первого запуска. История сессии остаётся доступной.  |
| `last_run_created_at` | Да | string | Время создания последнего запуска, а не последней активности. format: <code>"date-time"</code> |
| `usage` | Да | [Usage](schema-usage.md) |   |
| `phase` | Да | string / null |   |
| `namespace` | Да | string / null | Имя интеграции или workflow. От 1 до 128 байт UTF-8. NUL и строки только из пробелов запрещены. Точное сравнение без нормализации.  |
| `external_key` | Да | string / null | Ключ внешнего объекта с указанием источника. Не уникален между сессиями. От 1 до 512 байт UTF-8. NUL и строки только из пробелов запрещены. Точное сравнение.  |
| `active_run_id` | Да | string / null |   |
| `created_at` | Да | string |  format: <code>"date-time"</code> |
| `error` | Да | [Error](schema-error.md) / null |   |
| `id` | Да | string |  format: <code>"uuid"</code> |
| `last_run_id` | Да | string |  format: <code>"uuid"</code> |
| `sandbox` | Да | [SandboxState](schema-sandboxstate.md) |   |
| `status` | Да | [RunStatus](schema-runstatus.md) |   |
| `configuration` | Да | [SessionListConfiguration](schema-sessionlistconfiguration.md) |   |
| `final_message` | Нет | [Message](schema-message.md) / null | Ключ отсутствует, только если его исключили из ответа. Если у последнего запуска нет итогового сообщения, значение равно null.  |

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

[Все схемы](schemas.md) · [HTTP API](index.md)
