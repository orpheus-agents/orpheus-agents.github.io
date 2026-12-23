# Каталог сервисов

```http
GET /api/v1/services
```

Возвращает страницу сервисов в порядке кодов. Курсоры действуют с теми же фильтрами. Запрос не обращается к провайдерам и не читает секреты.

**operationId:** `get_services`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

## Параметры

| Имя | Где | Обязательный | Тип | Описание и ограничения |
| --- | --- | --- | --- | --- |
| `code` | query | Нет | array&lt;string&gt; | Точное совпадение с одним из кодов. Для нескольких кодов повторите параметр. Нельзя сочетать с search. minItems: <code>1</code><br>maxItems: <code>50</code><br>uniqueItems: <code>true</code><br>items.pattern: <code>^[a-z][a-z0-9_-]{0,63}$</code> |
| `search` | query | Нет | string | Поиск подстроки в коде, названии или описании с простым регистровым свёртыванием Unicode. Straße совпадает с STRAẞE, но не с STRASSE. Нужен хотя бы один непробельный символ. Для поиска за пределами ASCII база и клиент должны использовать UTF-8. Нельзя сочетать с code. minLength: <code>1</code> |
| `limit` | query | Нет | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>200</code> |
| `cursor` | query | Нет | string |  minLength: <code>1</code><br>maxLength: <code>8192</code> |

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Страница сервисов. На границах списка соответствующий курсор равен null. | `application/json`: [Services](schema-services.md) |
| 401 | Требуется авторизация | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Неверные параметры запроса или курсор | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Авторизация или хранилище сервисов временно недоступны | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
