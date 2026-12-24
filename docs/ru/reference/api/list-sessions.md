# Список сессий

```http
GET /api/v1/sessions
```

Список сессий

**operationId:** `list_sessions`

## Авторизация

HTTPBearer / BrowserSession

Условия браузерного доступа: [авторизация](../../operations/sso.md). Изменяющие данные запросы к сессиям требуют Bearer-ключ.

## Параметры

| Имя | Где | Обязательный | Тип | Описание и ограничения |
| --- | --- | --- | --- | --- |
| `exclude` | query | Нет | array&lt;[SessionExclude](schema-sessionexclude.md)&gt; | Перечислите через запятую поля, которые нужно исключить из каждой сессии. Без параметра API вернёт все поля. Фильтры, порядок и курсоры сохранятся. minItems: <code>1</code><br>maxItems: <code>3</code><br>uniqueItems: <code>true</code> |
| `activity` | query | Нет | string | Завершён ли последний запуск. Объединяется со status через AND. enum: <code>["all","active","inactive"]</code><br>default: <code>"all"</code> |
| `sort` | query | Нет | string | Время, используемое для сортировки и позиции курсора. enum: <code>["created_at","last_run_created_at"]</code><br>default: <code>"created_at"</code> |
| `last_run_created_from` | query | Нет | string | Включённая нижняя граница времени создания последнего запуска. Требует last_run_created_to. format: <code>"date-time"</code> |
| `last_run_created_to` | query | Нет | string | Исключённая верхняя граница времени создания последнего запуска. Требует last_run_created_from. Диапазон до 31 дня. format: <code>"date-time"</code> |
| `namespace` | query | Нет | string | Точное совпадение. От 1 до 128 байт UTF-8. NUL и строки только из пробелов запрещены. minLength: <code>1</code><br>maxLength: <code>128</code> |
| `namespace_contains` | query | Нет | string | Поиск подстроки без учёта регистра. Применяется вместе с namespace по условию И. От 1 до 128 байт UTF-8. Запрещены NUL и строки из одних пробелов. minLength: <code>1</code><br>maxLength: <code>128</code> |
| `profile` | query | Нет | string | Точное совпадение сохранённого имени профиля сессии с учётом регистра. minLength: <code>1</code> |
| `model` | query | Нет | string | Точное совпадение сохранённой модели сессии с учётом регистра. minLength: <code>1</code> |
| `model_contains` | query | Нет | string | Поиск подстроки в сохранённой модели сессии без учёта регистра. Применяется вместе с model по условию И. minLength: <code>1</code> |
| `external_key` | query | Нет | string | Точное совпадение. От 1 до 512 байт UTF-8. NUL и строки только из пробелов запрещены. minLength: <code>1</code><br>maxLength: <code>512</code> |
| `status` | query | Нет | [RunStatus](schema-runstatus.md) |   |
| `order` | query | Нет | string |  enum: <code>["asc","desc"]</code><br>default: <code>"asc"</code> |
| `limit` | query | Нет | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>200</code> |
| `cursor` | query | Нет | string / null |   |

## Как сократить ответ

```http
GET /api/v1/sessions?activity=inactive&exclude=configuration.agent.instructions,configuration.hooks,final_message
```

В этом списке прошедших сессий нет инструкций агента, хуков и итоговых сообщений. Если [`next_cursor`](schema-sessionpage.md) не равен `null`, передайте его как `cursor` в следующем запросе. Сохраните фильтры (здесь `activity=inactive`) и сортировку. Повторите `exclude` для того же набора полей или измените его.

Если исключить [`final_message`](schema-sessionlistitem.md), ключа в ответе не будет. Если ключ оставили и у последнего запуска нет итогового сообщения, API вернёт `"final_message": null`. [Запрос одной сессии](get-session.md) всегда возвращает все поля.

Передайте `exclude` один раз. Пустое значение, неизвестное имя, повтор поля или параметра вернут `422 validation_error`.

## Ответы

| Код | Описание | Содержимое |
| --- | --- | --- |
| 200 | Успешный ответ | `application/json`: [SessionPage](schema-sessionpage.md) |
| 400 | Некорректный запрос | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 401 | Требуется авторизация | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 404 | Ресурс не найден | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 409 | Конфликт | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 413 | Превышен размер содержимого | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 415 | Неподдерживаемый тип содержимого | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Некорректные данные | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Сервис недоступен | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
