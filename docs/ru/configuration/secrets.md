# Доступы и секреты

## Настройте сервисы {#services}

Сервис описывает адрес системы и данные, которые получит клиент в песочнице. Укажите один и тот же каталог в [`orpheus.toml`](profiles.md) на API и worker.

```toml
[services.helpdesk]
id = "197eeb73-6ceb-42f3-aea9-9b99b0dbbac2"
name = "Хелпдеск"
description = "Чтение обращений поддержки и публикация ответов."
delivery = "direct"
endpoint = "https://helpdesk.example.com"

[services.helpdesk.credentials]
key = { env = "SUPPORT_READ_TOKEN", as = "HELPDESK_TOKEN" }

[services.helpdesk.environment]
HELPDESK_URL = { from = "endpoint" }
```

Код сервиса должен соответствовать `[a-z][a-z0-9_-]{0,63}`. Укажите уникальный ненулевой UUID в `id`, название, описание, режим `delivery` ([broker](#broker) или direct), HTTP(S)-адрес и хотя бы одну запись в `environment`. Для адреса с путём используйте `from = "endpoint"`, для хоста с портом — `from = "endpoint.host"`. Для режима `broker` обязательна хотя бы одна ссылка на `endpoint` или `endpoint.host`. Обычное значение можно записать строкой. Для прямого доступа в `credentials` укажите имя ENV worker. Поле `as` задаёт имя в песочнице, по умолчанию оно совпадает с именем на worker.

Задайте `SUPPORT_READ_TOKEN` на **worker Orpheus**. Клиент получит его значение в `HELPDESK_TOKEN` и адрес из TOML в `HELPDESK_URL`. При создании сессии выберите сервис в [`configuration.sandbox.services`](../reference/api/create-session.md):

```json
{
  "template": "codex",
  "services": ["helpdesk"]
}
```

JSON показывает значение [`configuration.sandbox`](../reference/api/create-session.md). Агент и хуки сессии получают выбранные переменные. Само добавление сервиса в каталог не даёт доступ к нему каждой сессии.

[`GET /api/v1/services`](../reference/api/get-services.md) возвращает коды, названия, описания и имена ENV у клиента в `env_names` с сортировкой по коду. В списке выбора коды не повторяются. Неизвестный код отклоняет запрос целиком с `422 unknown_service`.

[Workflows Mattermost](../reference/mattermost.md#workflow-services) выбирают коды через `services`. [Workflows ревью GitLab](../reference/gitlab-review.md#workflow-services) также выбирают сервисы явно. В [Space](../space/schedules.md#environment) сервисы явно задаются в каждом задании. Пользователю с правом редактирования задания доступен весь каталог, в том числе сервис с API-ключом Space. Права внешнего токена при этом сохраняются.

## HTTP-брокер {#broker}

Для клиента Helpdesk, который отправляет ключ в `X-API-Key`, замените строку `delivery` в разделе `[services.helpdesk]` выше двумя строками. Сохраните UUID и ссылку на адрес в `environment`.

```toml
delivery = "broker"
broker = { auth = "header", header = "X-API-Key" }
```

1. Выполните `orpheus migrate up`. Запустите `orpheus broker` с той же [БД](../reference/environment.md#env-database-url) и тем же [TOML](profiles.md), что у API и worker.
2. Передайте постоянный ключ `SUPPORT_READ_TOKEN` брокеру. Его имя нельзя использовать в прямых сервисах или [ручных ссылках](#individual-variables). Без ключа брокер ответит `503` только для этого сервиса.
3. Сгенерируйте ключ командой `openssl rand -base64 32 | tr '+/' '-_'`. Передайте результат вместе с завершающим `=` в [`BROKER_SIGNING_KEY`](../reference/environment.md#env-broker-signing-key) только worker и брокеру. Смена ключа аннулирует выданные токены.
4. Задайте на worker [`BROKER_PUBLIC_URL`](../reference/environment.md#env-broker-public-url) со значением `https://broker.example.com`. Направьте весь домен на порт 8000 брокера. Сохраните кодирование пути и параметров. Отключите кеш, запись полных URL и буферизацию запросов и ответов. Проверьте передачу завершающих заголовков и ранний ответ до конца загрузки файла. Порт 9100 оставьте внутри сети.
5. В Kubernetes оставьте брокеру минимум 10 секунд после завершения `preStop`, чтобы закрыть потоки и сохранить историю. Для хука на три секунды задайте `terminationGracePeriodSeconds` не меньше 13.

Клиент получит в `HELPDESK_URL` адрес брокера с исходным путём, в `HELPDESK_TOKEN` — подписанный токен для пары сессия–сервис. Брокер проверяет доступ при каждом запросе и подставляет постоянный ключ. Используйте один способ авторизации.

| Настройка | Что отправляет клиент |
| --- | --- |
| `auth = "header"` и `header = "X-API-Key"` | Токен в указанном заголовке. В `credentials` одно поле |
| `auth = "bearer"` | `Authorization: Bearer <token>`. В `credentials` одно поле |
| `auth = "basic"` | HTTP Basic с именем `broker` и токеном в качестве пароля. Обязательны `credentials.username` и `credentials.password` |

Нужны готовая песочница и разрешённый этап запуска агента, работы агента или выполнения хука. На старт процесса отводится до пяти минут. В паузе доступа нет. Копия токена действует и вне песочницы, в том числе в следующих разрешённых запусках этой сессии. Доступ распространяется на все пути сервиса. Сам сервис может вернуть секрет в ответе.

Брокер убирает `Cookie` и `Set-Cookie`. Перенаправления в пределах того же протокола, хоста и порта становятся путями на брокере. Для другого адреса брокер сохраняет статус 3xx и тело, но удаляет `Location`. Если загрузка файла зависит от такого перехода, обрабатывайте её отдельно. Передавайте токен только по HTTPS на настроенный адрес брокера. При переходе проверяйте схему, хост и порт. [Как проверить запросы в Web](../web/sessions.md#broker).

## Отдельные переменные {#individual-variables}

Через [`env_from`](../reference/api/create-session.md) можно дополнительно запросить ENV worker по имени. Разрешены имена источников `credentials.*.env` сервисов с прямым доступом и имена из [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist). Настройте список одинаково на API и worker.

Если сервисы или явные настройки одного уровня задают одну ENV клиента, worker объединяет равные значения. Разные значения останавливают запуск процесса. Настройка уровня запуска перекрывает одноимённую переменную сессии для хуков запуска.

## Секреты только для хуков {#hook-secrets}

Поля [`services`, `env` и `env_from`](../reference/api/create-session.md) на верхнем уровне запросов создания сессии и [нового запуска](../reference/api/create-run.md) доступны только [`before_run`](hooks.md#hook-before-run) и [`after_run`](hooks.md#hook-after-run) этого запуска. Агент и `after_create` их не получают. Например, `"services": ["helpdesk"]` на верхнем уровне запроса даёт доступ к хелпдеску хукам публикации. Не записывайте эти секреты в доступные агенту файлы или вывод хука.

Эта область действия относится к текущему запросу, а не к сервису в целом. Сервисы каталога можно выбрать для агентов в других сессиях, включая задания Space. Чтобы токен не появлялся в выборе сервисов, оставьте его имя вне каталога, разрешите через [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist) и передавайте через верхнеуровневый `env_from`. Это не ограничивает доверенные API-клиенты, которые могут явно выбирать разрешённые имена ENV.

## Примените изменения каталога {#changes}

Сохраняйте UUID сервисов и не назначайте их другим сервисам. После изменения каталога перезапустите API, worker и брокер, если он используется. Сессия и запуск хранят выбранные коды. При старте каждого нового процесса worker читает текущие определения и значения ENV. Уже запущенный агент продолжает работу с окружением своего процесса.

Чтобы запустить агента с новым окружением, создайте новую сессию. В Mattermost увеличьте [`revision`](../integrations/mattermost/reload.md) workflow. В Space [сбросьте контекст](../space/schedules.md) задания, которое продолжает одну сессию. Смена выбранных кодов сервисов также начинает новый контекст при следующем подходящем выполнении.

Явные значения [`sandbox.env`](../reference/api/create-session.md) шифруются при хранении в БД ключом [`ENV_ENCRYPTION_KEY`](../reference/environment.md#env-env-encryption-key). Сохраняйте этот ключ между перезапусками и резервируйте отдельно от БД. Системные имена, включая [`OPENAI_API_KEY`](authentication.md#api-key), [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key) и [`ORPHEUS_*`](../reference/environment.md) из зарезервированного списка, нельзя использовать как произвольные секреты.

[Пример публикации через хук](../integrations/custom/helpdesk-hook.md)
