# Запросы через брокер за один запуск

```http
GET /api/v1/sessions/{sid}/runs/{rid}/broker-requests
```

Запросы отсортированы по ID. Следующая страница начинается после последнего полученного ID. Параллельные запросы могут записаться в другом порядке. Чтобы увидеть запоздавшие записи, перечитайте загруженные страницы с начала.

**operationId:** `list_broker_requests`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

## Параметры

| Имя | Где | Обязательный | Тип | Описание и ограничения |
| --- | --- | --- | --- | --- |
| `sid` | path | Да | string |  format: <code>"uuid"</code> |
| `rid` | path | Да | string |  format: <code>"uuid"</code> |
| `limit` | query | Нет | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>100</code> |
| `order` | query | Нет | string | Порядок сортировки по ID запроса. При передаче курсора сохраняйте порядок и фильтры. enum: <code>["asc","desc"]</code><br>default: <code>"desc"</code> |
| `cursor` | query | Нет | string |   |
| `service_id` | query | Нет | string |  format: <code>"uuid"</code> |
| `errors_only` | query | Нет | boolean |  default: <code>false</code> |

Для следующей страницы передайте `next_cursor` из ответа как `cursor`. Значение `null` означает конец списка. При смене сессии, запуска, порядка или фильтров начните без курсора, иначе API вернёт `400 invalid_cursor`.

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Успешный ответ | `application/json`: [BrokerRequestPage](schema-brokerrequestpage.md) |
| 400 | Некорректный запрос | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 401 | Требуется авторизация | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 404 | Ресурс не найден | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 409 | Конфликт | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 413 | Превышен размер содержимого | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 415 | Неподдерживаемый тип содержимого | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Некорректные данные | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Сервис недоступен | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
