# Страница сервисов Orpheus

```http
GET /api/v1/services
```

Сервисы отсортированы по коду. Курсоры действуют с теми же фильтрами. В заданиях передавайте коды сервисов.

**operationId:** `GetServices`

## Авторизация

bearerAuth / browserSession / Без авторизации в режиме anonymous

Условия доступа, браузерной записи и SAML callback: [авторизация Space](../../space/access.md).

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
| 200 | Успешный ответ | `application/json`: [Services](schema-services.md) |
| default | Структурированная ошибка. 401 — авторизация, 403 — CSRF или schedule_forbidden, 404 — не найдено, 409 — конфликт, 422 — валидация, 503 — сервис недоступен. | `application/json`: [Problem](schema-problem.md) |

[HTTP API](index.md)
