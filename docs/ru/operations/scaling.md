# Производительность и параллельность

Начните с лимитов, которые соответствуют доступной квоте модели и AgentBox. Увеличение числа worker не увеличивает квоты внешних сервисов.

| Параметр | Уровень |
| --- | --- |
| [`MAX_CONCURRENT_SESSIONS`](../reference/environment.md#env-max-concurrent-sessions) | Общая ёмкость исполнения Orpheus |
| [`max_concurrent_runs`](../reference/mattermost.md#workflow-max-concurrent-runs) | Одновременные запуски Mattermost workflow |
| [`max_concurrent_runs`](../reference/telegram.md#workflow-max-concurrent-runs) | Одновременные запуски на workflow Telegram |
| [`MAX_PARALLEL_THREADS`](../reference/mattermost.md#env-max-parallel-threads) | Параллельная обработка тредов коннектором |
| `MAX_CONCURRENT_REVIEWS` | Одновременные ревью, отдельно для [GitLab](../reference/gitlab-review.md#env-max-concurrent-reviews) и [GitHub](../reference/github-review.md#process) |
| [`message_batch_window`](../reference/mattermost.md#workflow-message-batch-window) | Объединение близких сообщений перед запуском |

В одной сессии выполняется один запуск. Независимые сессии могут работать параллельно.

Несколько API и worker должны использовать одну БД, одинаковые настройки хранилищ авторизации, allowlist и ключ шифрования. Системные настройки, влияющие на приём задач, должны совпадать. Не применяйте разные лимиты к экземплярам одной инсталляции.

Mattermost-коннектор запускайте в одном экземпляре на источник (сервер и бот). Для независимых источников возможны отдельные процессы. Не увеличивайте число реплик одного источника как способ ускорения.

В [Telegram](../integrations/telegram/operations.md) назначьте каждому боту один процесс, а каждому процессу отдельную базу. При обновлении дождитесь остановки старого экземпляра.

Для [GitLab](../integrations/gitlab/operations.md) запустите один коннектор на инсталляцию GitLab и бота, для [GitHub](../integrations/github/connect.md) — один на инсталляцию Orpheus и пользователя-ревьюера. Чтобы ускорить ревью, измените лимит параллельности.

При росте задержки проверьте активные задачи, квоты аккаунтов, ошибки подготовки песочниц и время ответа корпоративных API. [Восстановление Mattermost](../integrations/mattermost/reload.md#recovery) ограничено окнами истории. Новые события получают приоритет перед восстановлением архива.
