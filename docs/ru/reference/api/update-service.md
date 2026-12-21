# Изменение сервиса

```http
PATCH /api/v1/services/{id}
```

Переданные словари заменяют предыдущие назначения. В secrets обновляются только указанные поля. При переходе в direct укажите null в broker. Для записи из браузера нужны Origin и X-Orpheus-CSRF.

**operationId:** `update_service`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

[Пример назначения полей и секретов](../../configuration/secrets.md#credential-fields)

## Параметры

| Имя | Где | Обязательный | Тип | Описание и ограничения |
| --- | --- | --- | --- | --- |
| `id` | path | Да | string |  format: <code>"uuid"</code> |

## Тело запроса

`application/json`: [UpdateService](schema-updateservice.md)

```json
{
  "$ref": "#/components/schemas/UpdateService"
}
```

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Обновлённый сервис | `application/json`: [ServiceDetails](schema-servicedetails.md) |
| default | Некорректный ввод (422), нет авторизации (401), запрещённый Origin браузера (403), запись не найдена (404), дубликат (409) или недоступный провайдер/хранилище (503). | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
