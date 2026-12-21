# Получение сервиса

```http
GET /api/v1/services/{id}
```

Возвращает настройки сервиса по UUID.

**operationId:** `get_service`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

## Параметры

| Имя | Где | Обязательный | Тип | Описание и ограничения |
| --- | --- | --- | --- | --- |
| `id` | path | Да | string |  format: <code>"uuid"</code> |

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Зарегистрированный сервис | `application/json`: [ServiceDetails](schema-servicedetails.md) |
| default | Некорректный ввод (422), нет авторизации (401), запрещённый Origin браузера (403), запись не найдена (404), дубликат (409) или недоступный провайдер/хранилище (503). | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
