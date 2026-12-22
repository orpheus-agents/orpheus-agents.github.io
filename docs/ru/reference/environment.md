# Конфигурация Orpheus

Orpheus получает настройки из переменных окружения. В быстром старте [`.env`](../getting-started/requirements.md#settings) читает Docker Compose или [`kubectl` при создании Secret](../getting-started/kubernetes.md#database). Флаги команды `serve` имеют приоритет для адресов прослушивания.

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| <span id="env-database-url"></span>`DATABASE_URL` | `required` | PostgreSQL для API, worker, брокера и миграций |
| <span id="env-orpheus-config-file"></span>`ORPHEUS_CONFIG_FILE` | [`orpheus.toml`](../configuration/profiles.md) | Путь к настройкам хранилищ авторизации для API и worker |
| <span id="env-orpheus-migrations-dir"></span>`ORPHEUS_MIGRATIONS_DIR` | `migrations` | Каталог миграций. Флаг --dir имеет приоритет |
| <span id="env-public-api-keys"></span>`PUBLIC_API_KEYS` | `[]` | JSON-массив Bearer-ключей с одинаковым доступом |
| <span id="env-env-encryption-key"></span>`ENV_ENCRYPTION_KEY` | `required` | Для API и worker. 32 байта в base64url с дополнением. Шифрует ENV сессий, API-ключи моделей и секреты direct |
| <span id="env-broker-encryption-key"></span>`BROKER_ENCRYPTION_KEY` | `unset` | Обязателен на API и брокере для [сервисов broker](../configuration/secrets.md#broker). Независимый ключ из 32 случайных байт в base64url с дополнением |
| <span id="env-broker-public-url"></span>`BROKER_PUBLIC_URL` | `unset` | Обязателен на worker для [доступа через брокер](../configuration/secrets.md#broker). HTTPS-адрес без префикса пути |
| <span id="env-broker-signing-key"></span>`BROKER_SIGNING_KEY` | `unset` | Общий ключ worker и [брокера](../configuration/secrets.md#broker). 32 случайных байта в base64url с дополнением |
| <span id="env-harness-env-allowlist"></span>`HARNESS_ENV_ALLOWLIST` | `[]` | JSON-массив имён ENV worker для [ручных ссылок](../configuration/secrets.md#individual-variables) |
| <span id="env-agentbox-api-key"></span>`AGENTBOX_API_KEY` | `required on worker` | Доступ к AgentBox. Также передайте API для [регистрации шаблонов](../configuration/templates.md#register) |
| <span id="env-agentbox-api-url"></span>`AGENTBOX_API_URL` | `unset` | Явный origin API AgentBox. Используйте одинаковые настройки адреса на API и worker |
| <span id="env-agentbox-domain"></span>`AGENTBOX_DOMAIN` | `agentbox-runtime.ru` | Домен для `https://api.<domain>`, если явный API URL не задан |
| <span id="env-agentbox-debug"></span>`AGENTBOX_DEBUG` | `false` | Выбирает `http://localhost:3000`, если явный API URL не задан |
| <span id="env-sandbox-proxy-url"></span>`SANDBOX_PROXY_URL` | `https://sandbox-proxy.agentbox.ru:65181` | Прокси агента: HTTP, HTTPS, SOCKS5 или SOCKS5H. Пустое значение отключает подстановку. [Совместимость с авторизацией](../configuration/authentication.md#network-proxy) |
| <span id="env-max-concurrent-sessions"></span>`MAX_CONCURRENT_SESSIONS` | `50` | Занятые слоты исполнения, включая подготовку и завершение |
| <span id="env-default-max-session-tokens"></span>`DEFAULT_MAX_SESSION_TOKENS` | `100000000` | Бюджет токенов новой сессии |
| <span id="env-max-tool-result-bytes"></span>`MAX_TOOL_RESULT_BYTES` | `524288` | Объём сохраняемого вывода инструмента |
| <span id="env-max-hook-output-bytes"></span>`MAX_HOOK_OUTPUT_BYTES` | `524288` | Объём сохраняемого stdout/stderr хука |
| <span id="env-max-request-bytes"></span>`MAX_REQUEST_BYTES` | `1048576` | Предельный размер запроса API в байтах |
| <span id="env-database-ping-timeout"></span>`DATABASE_PING_TIMEOUT` | `2` | Таймаут проверки БД, секунды |
| <span id="env-cancel-grace-seconds"></span>`CANCEL_GRACE_SECONDS` | `30` | Ожидание мягкой отмены |
| <span id="env-worker-poll-seconds"></span>`WORKER_POLL_SECONDS` | `1` | Интервал опроса worker |
| <span id="env-sandbox-provision-timeout-seconds"></span>`SANDBOX_PROVISION_TIMEOUT_SECONDS` | `120` | Дедлайн первоначального создания и подключения песочницы, секунды. Применяется к новым попыткам |
| <span id="env-sandbox-paused-retention-days"></span>`SANDBOX_PAUSED_RETENTION_DAYS` | `14` | [Хранение песочниц на паузе](../configuration/sandbox-retention.md) после завершения последнего запуска, целое число 1–100 дней. Настройка worker |
| <span id="env-sandbox-cleanup-batch-size"></span>`SANDBOX_CLEANUP_BATCH_SIZE` | `1000` | [Число сессий за проход уборки worker](../configuration/sandbox-retention.md), включая повторы. Положительное целое число |
| <span id="env-rpc-timeout-seconds"></span>`RPC_TIMEOUT_SECONDS` | `30` | Таймаут отдельного RPC агента |
| <span id="env-orpheus-host"></span><span id="env-orpheus-port"></span>`ORPHEUS_HOST / ORPHEUS_PORT` | `0.0.0.0 / 8000` | Адрес API |
| <span id="env-orpheus-system-host"></span><span id="env-orpheus-system-port"></span>`ORPHEUS_SYSTEM_HOST / ORPHEUS_SYSTEM_PORT` | `0.0.0.0 / 9100` | Проверки процесса и [сервисные метрики](../operations/monitoring.md#service-metrics). Доступ только из доверенной сети |
| <span id="env-orpheus-browser-auth"></span>`ORPHEUS_BROWSER_AUTH` | `api_only` | api_only, anonymous или saml |
| <span id="env-orpheus-public-url"></span>`ORPHEUS_PUBLIC_URL` | `unset` | Точный внешний origin для [браузерных изменений](../operations/sso.md#template-writes). HTTPS обязателен для SAML |
| <span id="env-saml-sp-entity-id"></span>`SAML_SP_ENTITY_ID` | `unset` | Идентификатор SP |
| <span id="env-saml-idp-metadata-file"></span>`SAML_IDP_METADATA_FILE` | `unset` | Путь к XML метаданных IdP |
| <span id="env-saml-sp-cert-file"></span>`SAML_SP_CERT_FILE` | `unset` | Путь к сертификату SP |
| <span id="env-saml-sp-key-file"></span>`SAML_SP_KEY_FILE` | `unset` | Путь к приватному ключу SP |
| <span id="env-browser-session-ttl-seconds"></span>`BROWSER_SESSION_TTL_SECONDS` | `43200` | Время браузерной сессии, 300-86400 секунд |

`required` означает обязательное значение, `unset` означает отсутствие значения. SAML-поля обязательны в режиме `saml`.

Задайте одинаковые настройки хранилищ авторизации, [`HARNESS_ENV_ALLOWLIST`](#env-harness-env-allowlist) и [`ENV_ENCRYPTION_KEY`](#env-env-encryption-key) на API и worker. После изменения ENV пересоздайте контейнеры. [Настройка сервисов и секретов](../configuration/secrets.md).
