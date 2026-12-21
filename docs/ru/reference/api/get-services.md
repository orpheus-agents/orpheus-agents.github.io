# Каталог сервисов

```http
GET /api/v1/services
```

Возвращает все сервисы из базы данных в порядке кодов. Запрос не обращается к провайдерам и не читает секреты.

**operationId:** `get_services`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Настроенные сервисы | `application/json`: [Services](schema-services.md) |
| 401 | Требуется авторизация | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Авторизация или хранилище сервисов временно недоступны | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
