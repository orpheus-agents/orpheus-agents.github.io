# Создание сервиса

```http
POST /api/v1/services
```

Код сервиса менять нельзя. При записи из браузера нужны настроенный Origin и заголовок X-Orpheus-CSRF со значением 1. В credentials указаны имена ENV для каждого поля. Значения secrets можно только записать.

**operationId:** `create_service`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

[Пример назначения полей и секретов](../../configuration/secrets.md#credential-fields)

## Тело запроса

`application/json`: [CreateService](schema-createservice.md)

```json
{
  "$ref": "#/components/schemas/CreateService"
}
```

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 201 | Зарегистрированный сервис | `application/json`: [ServiceDetails](schema-servicedetails.md) |
| default | Некорректный ввод (422), нет авторизации (401), запрещённый Origin браузера (403), запись не найдена (404), дубликат (409) или недоступный провайдер/хранилище (503). | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
