# Конфигурация ревью GitHub PR

[Коннектор GitHub](../integrations/github/connect.md) читает переменные окружения при запуске. Они имеют приоритет над локальным `.env`.

## Подключение {#connections}

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `GITHUB_TOKEN` | Обязательна | Токен пользователя, у которого запрашивают ревью |
| `GITHUB_REPOSITORIES` | Все доступные для записи | Фильтр опроса по именам через запятую, например `team/api,team/web`. Архивные и отключённые репозитории исключены |
| `ORPHEUS_BASE_URL` | Обязательна | Адрес API Orpheus без `/api/v1` |
| `ORPHEUS_API_KEY` | Обязательна | Один из [сервисных ключей Orpheus](environment.md#env-public-api-keys) |
| `ORPHEUS_WEB_BASE_URL` | `ORPHEUS_BASE_URL` | Адрес Web для ссылок на сессии |
| `WORKFLOWS_DIR` | `workflows` | Каталог Markdown-файлов. В примере Compose задан `/var/app/workflows` |

## Процесс и лимиты {#process}

Интервалы и таймауты задавайте целым положительным числом секунд.

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `POLL_INTERVAL_SECONDS` | `30` | Интервал опроса GitHub |
| `MAX_CONCURRENT_REVIEWS` | `4` | Число одновременных ревью, от 1 до 1024. Учитывайте [лимит Orpheus](../operations/scaling.md) |
| `HTTP_TIMEOUT_SECONDS` | `30` | Таймаут HTTP-запроса |
| `RUN_TIMEOUT_SECONDS` | `3600` | Таймаут запуска агента |
| `HOOK_TIMEOUT_SECONDS` | `300` | Таймаут хука |
| `SHUTDOWN_TIMEOUT_SECONDS` | `20` | Время на остановку коннектора |
| `MAX_SESSION_REQUEST_BYTES` | `1048576` | Лимит размера workflow и запроса создания сессии, от 1 до 16777216 байт. Учитывайте [лимит API](environment.md#env-max-request-bytes) |
| `RECONCILE_WORKER_COUNT` | `4` | Число параллельных задач сверки, от 1 до 64 |
| `RECONCILE_QUEUE_CAPACITY` | `128` | Размер очереди сверки, от 1 до 4096 |
| `LOG_LEVEL` | `error` | Для диагностики задайте `info` |
| `APP_MODE` | `prod` | Режим работы, `prod` или `dev` |

## Поля workflow {#workflow}

В [файле workflow](../integrations/github/connect.md) после YAML напишите правила ревью. Текст обязателен. Поле `repositories` выбирает правила внутри области опроса. Оно не расширяет доступ коннектора.

| Поле | Назначение |
| --- | --- |
| `id` | Уникальное имя по шаблону `[a-z0-9][a-z0-9_-]{0,79}` |
| `repositories` | Непустой список `owner/repo` без учёта регистра. Один репозиторий может входить только в один список. Допускается один общий workflow без этого поля |
| `profile` | Имя [профиля](../configuration/profiles.md) |
| `model` | Необязательная замена модели профиля |
| `sandbox_template` | Имя [шаблона песочницы](../configuration/templates.md) |
| <span id="workflow-services"></span>`services` | Явный список уникальных [кодов сервисов](../configuration/secrets.md#services). Допустим `[]` |
| `language` | Необязательный тег языка для текста агента, например `ru` |
| `notes.success` | Необязательный шаблон итогового комментария. <code v-pre>{{ .FindingsCount }}</code> — число подтверждённых замечаний |
| `notes.fail` | Необязательный шаблон ошибки. <code v-pre>{{ .Reason }}</code> — публичная причина, <code v-pre>{{ .SessionURL }}</code> — ссылка на сессию, если она доступна |

Коннектор сохраняет шаблоны комментариев вместе с сессией. Если читателям PR не следует видеть текст ошибки, задайте `notes.fail` без <code v-pre>{{ .Reason }}</code>.
