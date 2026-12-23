# Обновление и диагностика

Запускайте один экземпляр коннектора на бота. Один процесс может обслуживать нескольких ботов. У каждого процесса должна быть своя [база PostgreSQL](../../reference/telegram.md#env-database-url). Она хранит сообщения, в том числе обсуждения в группах. Ограничьте доступ и [защитите резервные копии](../../operations/backup.md).

## Примените изменения {#reload}

В Kubernetes используйте инструкции для [workflow](kubernetes.md#start), [замены Secret](kubernetes.md#secret) и [обновления версии](kubernetes.md#upgrade). В Compose при смене токена обновите его и в `.env`, и в [сервисе бота](connect.md#bot).

В [примере Compose](connect.md#compose) измените `workflows/assistant.md` или `.env`. Из каталога `examples/telegram` проверьте настройки и пересоздайте контейнер. Если проверка не прошла, исправьте ошибку до перезапуска.

```sh
docker compose run --rm --no-deps telegram validate
docker compose up -d --force-recreate --no-deps --wait telegram
```

Смена владельца маршрута сбрасывает диалог и запрашивает отмену работы. При удалении бота из конфигурации это затрагивает все его диалоги. Если изменили профиль в Orpheus и хотите начать с новым окружением, отправьте [`/new`](conversation.md#commands).

## Обновите образ в Compose {#image}

При смене образа сначала сделайте резервную копию. Остановите старый экземпляр, обновите тег в `compose.yaml` и [повторите миграции, проверку и запуск](connect.md#start). В Kubernetes выберите стратегию `Recreate` и дайте процессу хотя бы 10 секунд на завершение.

## Найдите причину сбоя {#diagnostics}

Для Kubernetes откройте [логи пода и системный порт](kubernetes.md#start). Для Compose выполните команды из `examples/telegram`.

```sh
docker compose logs --since=10m telegram
curl -fsS http://localhost:8082/readyz
curl -fsS http://localhost:8082/metrics | grep '^orpheus_telegram_'
```

| Симптом | Что проверить |
| --- | --- |
| Не запускается | Токен, [ID бота](../../reference/telegram.md#workflow-telegram-bot-id), доступ к PostgreSQL и Telegram, активный webhook и дубли маршрутов. При ошибке `409` проверьте, кто ещё получает сообщения этого бота |
| Работает только `/id` | Сверьте ID пользователя, группы и темы с [маршрутами](workflow.md#access). Проверьте, применились ли изменения |
| Пропущена часть обсуждения | Проверьте [Privacy Mode](workflow.md#privacy) и [бюджет контекста](../../reference/telegram.md#workflow-initial-context-token-budget) |
| Ошибка подготовки без вложений | Проверьте [сервис бота](connect.md#bot), совпадение токенов, Python и доступ к Telegram из песочницы |
| Группа стала супергруппой | Найдите `old_chat_id` и `new_chat_id` в предупреждении. Заново назначьте маршрут для нового ID. Коннектор снимает очередь, запрашивает остановку и очищает старый диалог. Права и история не переносятся |
| Ответ продублировался | Если подтверждение Telegram потерялось, коннектор повторяет отправку ограниченное число раз. Сверьте `run_id` с запуском в Orpheus перед повтором задачи |

## Проверьте состояние {#probes}

Оставьте [служебный порт](../../reference/telegram.md#env-listen-addr) в закрытой сети. `/healthz` проверяет процесс. `/readyz` возвращает 200 после восстановления состояния и 503 при запуске или остановке. Обе проверки локальные.

Следите за временем последнего успешного опроса `orpheus_telegram_last_poll_timestamp_seconds`, возрастом старейшего запроса `orpheus_telegram_oldest_input_age_seconds` и ростом `orpheus_telegram_delivery_errors_total`. Для диагностики пропущенного сообщения временно включите [`LOG_LEVEL=debug`](../../reference/telegram.md#env-log-level).
