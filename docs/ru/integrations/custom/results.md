# Получение результата и событий

Для простой интеграции периодически читайте [карточку запуска](../../reference/api/get-run.md). Завершённые состояния: `completed`, `failed`, `cancelled`. Текст ответа находится в [`final_message.text`](../../reference/api/get-run.md), если итоговое сообщение есть. Проверяйте и статус, и ошибку: наличие текста само по себе не означает успех.

Для интерфейса с обновлениями используйте SSE:

```sh
curl -N "http://localhost:8000/api/v1/sessions/$SESSION_ID/events/stream" \
  -H "Authorization: Bearer $ORPHEUS_API_KEY"
```

## Восстановление после разрыва

1. Получите [историю](../../reference/api/get-history.md) и сохраните [`event_cursor`](../../reference/api/get-history.md).
2. Откройте поток с [`after`](../../reference/api/stream-events.md), равным этому курсору.
3. Сохраняйте ID обработанных событий.
4. При переподключении передайте последний ID в [`Last-Event-ID`](../../reference/api/stream-events.md). Заголовок имеет приоритет над [`after`](../../reference/api/stream-events.md).
5. При недействительном курсоре получите новый снимок истории.

## Как собрать диалог {#history}

Читайте [страницы истории](../../reference/api/schema-historypage.md) по `next_cursor` до `null`. Чтобы получить только один запуск, задайте [`run_id`](../../reference/api/get-history.md). Обновления доступны по SSE и через [HTTP](../../reference/api/get-events.md). Поток относится ко всей сессии, поэтому для одного запуска проверяйте его ID в данных события.

1. Обрабатывайте [`message.updated`](../../reference/api/schema-messageevent.md), [`tool_call.updated`](../../reference/api/schema-toolcallevent.md) и [`compaction.updated`](../../reference/api/schema-compactionevent.md). Последнее событие отмечает [сжатие контекста](../../web/sessions.md#conversation).
2. По `data.id` добавьте или замените запись. Если после обновления пришла страница снимка со старой версией, сохраните новую. ID самого события нужен для продолжения потока.
3. Сортируйте записи по [`sort_key`](../../reference/api/schema-historysortkey.md) как строки ASCII по возрастанию. При уточнении позиции ключ может измениться. Например, отметка сжатия может переместиться между сообщениями.

SSE ускоряет получение обновлений. Проверка текущего состояния и сохранение отметки доставки нужны независимо от соединения. Для потока используйте отдельный HTTP-клиент без короткого таймаута обычных запросов.
