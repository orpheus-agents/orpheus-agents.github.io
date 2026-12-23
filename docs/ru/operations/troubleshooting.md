# Диагностика проблем

Начните с `docker compose ps -a`, карточки запуска и логов соответствующего сервиса.

| Симптом | Что проверить |
| --- | --- |
| Бот Telegram не отвечает | [Маршрут и Privacy Mode](../integrations/telegram/workflow.md), [webhook, повторный опрос и сервис бота](../integrations/telegram/operations.md#diagnostics) |
| Бот Mattermost не отвечает | Членство в канале, упоминание, [`include_ids`](../reference/mattermost.md#workflow-include-ids), [`reconcile_from`](../reference/mattermost.md#workflow-reconcile-from), токен |
| Workflow не загружается | [`validate`](../integrations/mattermost/reload.md), YAML, строковую [`revision`](../reference/mattermost.md#workflow-revision), пересечения маршрутов |
| [`unknown_profile`](../configuration/profiles.md) | Точное имя профиля, активность профиля и аккаунта в Настройках |
| [`unknown_service`](../configuration/secrets.md#services) | Сверьте коды в workflow и задании Space со списком в **Настройки → Сервисы**. Для Mattermost проверьте также [`files.service`](../reference/mattermost.md#workflow-files-service) |
| `environment_unavailable` / `hook_environment_unavailable` | Проверьте, что выбранные сервисы существуют, имена [`env_from`](../configuration/secrets.md#individual-variables) разрешены и заданы на worker, а значения одноимённых переменных на одном уровне совпадают |
| [`validation_error`](../reference/api/schema-error.md) | [`error.details`](../reference/api/schema-error.md) с путём некорректного поля |
| [`capacity_exhausted`](../configuration/limits.md) | Активные задачи, песочницы в ожидании удаления и лимит параллельности |
| `sandbox_provision_timeout` | Доступность AgentBox и логи worker. [Дедлайн первоначальной подготовки](../reference/environment.md#env-sandbox-provision-timeout-seconds) действует отдельно от таймаута запуска |
| `sandbox_cleanup_pending` | Воркер ещё ищет или удаляет песочницу. Сверьте [срок подготовки](../configuration/limits.md), логи воркера и ресурсы в AgentBox. Слот освободится после полного пустого поиска, начатого не раньше дедлайна. Если ID известен, нужно подтверждение удаления или отсутствия песочницы |
| `sandbox_provision_conflict` | Сопоставьте [`sandbox.error`](../reference/api/get-session.md), логи воркера и ресурсы AgentBox. При нескольких совпадениях Orpheus сохраняет слот до разрешения конфликта |
| `hook_timeout` в [`after_run`](../configuration/hooks.md#hook-after-run) | Проверьте доступность песочницы и длительность хука. Если Orpheus начал удаление, слот занят до подтверждения удаления или отсутствия песочницы |
| Ошибка авторизации модели | Авторизация аккаунта, доступ API/worker к его S3-хранилищу и доступ к модели |
| Ошибка подготовки файлов | Доступ к Mattermost из AgentBox, Python, размер файлов и [этап ошибки](../integrations/mattermost/files.md#delivery) |
| Ответ есть, файла нет | [Правила для outbox и доставку вложений](../integrations/mattermost/files.md) |
| Web сообщает об отсутствии доступа | [`ORPHEUS_BROWSER_AUTH`](../reference/environment.md#env-orpheus-browser-auth), SSO и публичный origin |
| Обновления приходят с задержкой | SSE-буферизацию reverse proxy и состояние подключения |
| SAML callback возвращает 401 | Подписи, ACS, время, AuthnStatement и метаданные |
| Старые модель или инструменты | Сохранённую конфигурацию сессии и [`revision`](../reference/mattermost.md#workflow-revision) workflow |

## Ошибка запроса через брокер {#broker}

Откройте [вкладку **Брокер**](../web/sessions.md#broker) нужного запуска. Найдите ID запроса в логе брокера по полю `broker_request_id`. Если брокер отклонил запрос до определения запуска, записи в карточке не будет. Тогда ищите в логах по времени и сверяйте [метрики](monitoring.md#broker).

| [Результат](../reference/api/schema-brokerrequest.md) | Что проверить |
| --- | --- |
| `upstream` | Статус вернул внешний сервис. При 401 или 403 проверьте его ключ и права |
| `denied` | При 401 проверьте подпись токена и способ авторизации. Передавайте токен один раз. При 403 проверьте, что сервис по-прежнему выбран и доступен [на этом этапе запуска](../configuration/secrets.md#broker) |
| `unavailable` | При 503 проверьте соединение с БД и доступ брокера к [ключу расшифровки](../reference/environment.md#env-broker-encryption-key). |
| `timeout`, `transport_error`, `client_disconnected` | Сверьте таймауты клиента и запуска, проверьте сеть и логи прокси. Если передача оборвалась после отправки заголовков, в истории может остаться HTTP 200 |

## Как собрать данные для разбора

Запишите действие пользователя, время, ID сессии и запуска. Посмотрите фазу и код ошибки в [данных запуска](../reference/api/get-run.md). Если в ошибке есть [`diagnostic_id`](../reference/api/schema-error.md), найдите в логах worker событие `execution.failure` с этим ID. Проверьте, какая операция завершилась ошибкой и что о ней записано в логе. Если ID диагностики нет, ищите по ID запуска и времени.

Проверьте, повторяется ли проблема на новой тестовой задаче. Перед передачей логов удалите секреты и ненужные данные пользователей.

Не удаляйте БД и не пересоздавайте все сессии как первый шаг. Например, отказ публикации не означает, что агенту нужно заново выполнять задачу. Сначала проверьте, не появился ли результат в целевой системе.

[Состояния и фазы](../reference/states.md) · [Ошибки API](../reference/api/conventions.md)
