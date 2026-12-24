# Конфигурация Telegram

[Подключение бота](../integrations/telegram/connect.md) · [Пример Compose](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram) · [Исходный код](https://github.com/orpheus-agents/orpheus-telegram)

## Окружение процесса {#environment}

В [примере Kubernetes](../integrations/telegram/kubernetes.md#prepare) адрес ядра и каталог workflow задаются в `telegram.yaml`, учётные данные и язык — в Secret `orpheus-telegram`.

Передайте переменные процессу. При запуске через Compose укажите их в `environment` контейнера. Программа сама не читает `.env`.

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="env-database-url"></span>`DATABASE_URL` | Обязательно | Отдельная база PostgreSQL на процесс. Для миграций дайте владельцу базы `USAGE` и `CREATE` на схему |
| <span id="env-orpheus-base-url"></span>`ORPHEUS_BASE_URL` | Обязательно | Адрес API Orpheus из сети коннектора |
| <span id="env-orpheus-api-key"></span>`ORPHEUS_API_KEY` | Обязательно | [Ключ API](environment.md#env-public-api-keys) Orpheus |
| <span id="env-telegram-bot-token"></span>`TELEGRAM_BOT_TOKEN` | Обязательно | Токен бота в примере. Имя переменной выбирает `telegram.token_env` |
| <span id="env-workflows-dir"></span>`WORKFLOWS_DIR` | `workflows` | Каталог Markdown-файлов без подкаталогов. Нужен хотя бы один workflow |
| <span id="env-telegram-language"></span>`TELEGRAM_LANGUAGE` | `en` | `en` или `ru` для служебных сообщений всех ботов. Язык ответов агента задают инструкции |
| <span id="env-telegram-proxy-url"></span>`TELEGRAM_PROXY_URL` | — | HTTP, HTTPS или SOCKS5 для всех ботов. Прокси песочницы задайте отдельно в [сервисе](../integrations/telegram/connect.md#bot) |
| <span id="env-transcription-api-key"></span>`TRANSCRIPTION_API_KEY` | — | Ключ API распознавания. Обязателен при включённом распознавании хотя бы в одном workflow |
| <span id="env-transcription-model"></span>`TRANSCRIPTION_MODEL` | `gpt-transcribe` | Модель распознавания речи |
| <span id="env-transcription-base-url"></span>`TRANSCRIPTION_BASE_URL` | `https://api.openai.com/v1` | Базовый HTTPS-адрес API |
| <span id="env-transcription-proxy-url"></span>`TRANSCRIPTION_PROXY_URL` | — | Отдельный прокси HTTP, HTTPS, SOCKS5 или SOCKS5H для распознавания |
| <span id="env-agentbox-api-key"></span>`AGENTBOX_API_KEY` | — | Ключ для [передачи файлов во время работы](../integrations/telegram/files.md#follow-up) |
| <span id="env-agentbox-api-url"></span>`AGENTBOX_API_URL` | — | Собственный адрес AgentBox SDK |
| <span id="env-max-request-bytes"></span>`MAX_REQUEST_BYTES` | `1048576` | Байты на запрос к Orpheus, от 16 384 до 1 048 576 |
| <span id="env-listen-addr"></span>`LISTEN_ADDR` | `:8080` | Адрес [проверок состояния и метрик](../integrations/telegram/operations.md#probes) |
| <span id="env-log-level"></span>`LOG_LEVEL` | `info` | `debug` показывает причины пропуска сообщений |

## Workflow {#workflow}

В [файле workflow](../integrations/telegram/workflow.md) используйте YAML и непустые инструкции после разделителя. Неизвестные и повторяющиеся поля, пустые значения `null` и дубли ID приводят к ошибке проверки.

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="workflow-id"></span>`id` | Обязательно | Уникальный идентификатор workflow |
| <span id="workflow-revision"></span>`revision` | Обязательно | Строка ревизии в кавычках, например `"1"` |
| <span id="workflow-telegram-token-env"></span>`telegram.token_env` | Обязательно | Имя переменной с токеном |
| <span id="workflow-telegram-bot-id"></span>`telegram.bot_id` | — | Ожидаемый положительный ID. Несовпадение блокирует запуск |
| <span id="workflow-profile"></span>`profile` | Обязательно | [Профиль](../configuration/profiles.md) по умолчанию |
| <span id="workflow-sandbox-template"></span>`sandbox_template` | Обязательно | [Шаблон](../configuration/templates.md) по умолчанию |
| <span id="workflow-profile-by-tag"></span>`profile_by_tag` | `{}` | [Выбор профиля и шаблона](../integrations/telegram/conversation.md#tags) при первом обращении |
| <span id="workflow-services"></span>`services` | `[]` | Коды [сервисов агента](../configuration/secrets.md#services). Добавьте код из [`files.service`](../integrations/telegram/connect.md#bot), чтобы дать агенту все права бота |
| <span id="workflow-env-from"></span>`env_from` | `[]` | Переменные worker для агента |

## Маршруты и обращения {#routes}

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="workflow-direct-messages"></span>`direct_messages` | `false` | Личка для перечисленных пользователей |
| <span id="workflow-allowed-user-ids"></span>`allowed_user_ids` | `[]` | Числовые ID пользователей. Пустой список закрывает личку и открывает запуск всем людям в [подключённых группах](../integrations/telegram/workflow.md#access) |
| <span id="workflow-allowed-chat-ids"></span>`allowed_chat_ids` | `[]` | ID групп, включая темы без отдельного маршрута |
| <span id="workflow-allowed-topics"></span>`allowed_topics` | `[]` | Пары `chat_id` и `topic_id` [с приоритетом над группой](../integrations/telegram/workflow.md#topics) |
| <span id="workflow-trigger-bot-ids"></span>`trigger_bot_ids` | `[]` | Боты, которые могут вызвать агента и дать контекст |
| <span id="workflow-context-bot-ids"></span>`context_bot_ids` | `[]` | Боты только для контекста |
| <span id="workflow-start-on-mention"></span>`start_on_mention` | `true` | В группе требуется обращение или ответ боту. `false` запускает агента на каждое подходящее сообщение разрешённого отправителя |
| <span id="workflow-trigger-names"></span>`trigger_names` | `[]` | Имена в начале первой строки без учёта регистра |
| <span id="workflow-trigger-name-regex"></span>`trigger_name_regex` | `""` | Регулярное выражение Go для имени. Не должно совпадать с пустой строкой |
| <span id="workflow-request-reactions"></span>`request_reactions` | `false` | Попытаться поставить 👀 при принятии нового запуска |
| <span id="workflow-send-commentary-messages"></span>`send_commentary_messages` | `true` | Публиковать промежуточные комментарии без звука |

## Запуски и контекст {#limits}

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="workflow-draining"></span>`draining` | `false` | Приостановить новые запуски и уточнения |
| <span id="workflow-message-batch-window"></span>`message_batch_window` | `0s` | Окно объединения от первого обращения. `0s` обрабатывает запросы по одному |
| <span id="workflow-max-concurrent-runs"></span>`max_concurrent_runs` | `10` | Одновременные запуски workflow |
| <span id="workflow-run-timeout-seconds"></span>`run_timeout_seconds` | `3600` | Время работы агента в секундах |
| <span id="workflow-hook-timeout-seconds"></span>`hook_timeout_seconds` | `120` | Время подготовки файлов в секундах |
| <span id="workflow-max-session-tokens"></span>`max_session_tokens` | `100000000` | Бюджет токенов сессии |
| <span id="workflow-initial-context-token-budget"></span>`initial_context_token_budget` | `100000` | Примерный бюджет контекста, минимум 64 токена. Для восстановления хранится до 256 последних записей в пределах бюджета плюс незавершённые запросы |

## Вложения {#files}

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="workflow-files-service"></span>`files.service` | `telegram` | Код [сервиса бота](../integrations/telegram/connect.md#bot) для всех запусков |
| <span id="workflow-files-max-file-bytes"></span>`files.max_file_bytes` | `10485760` | Байты на обычный файл |
| <span id="workflow-files-max-image-bytes"></span>`files.max_image_bytes` | `20971520` | Байты на изображение |
| <span id="workflow-files-max-batch-bytes"></span>`files.max_batch_bytes` | `104857600` | Байты на пакет вложений, максимум 100 МиБ |

## Голосовые сообщения {#voice}

[Настройка распознавания](../integrations/telegram/files.md#voice)

| Поле | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="workflow-voice-mode"></span>`voice.mode` | `disabled` | `addressed` для явных запросов пользователей с доступом. `allowed` для записей людей из списка. В группах и темах этот режим требует непустой [список](#workflow-allowed-user-ids). `all` для всех, кто может писать в группу или тему от своего имени, включая тех, кто в группу не вступил |
| <span id="workflow-voice-max-duration"></span>`voice.max_duration` | `10m` | Максимальная длительность записи. Укажите положительный интервал, например `90s` |
| <span id="workflow-voice-show-transcription"></span>`voice.show_transcription` | `false` | Тихий ответ с расшифровкой голосового запроса в сворачиваемой цитате |
