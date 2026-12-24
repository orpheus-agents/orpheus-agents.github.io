# Подключение бота

Бот отвечает в личных чатах, группах и отдельных темах. Коннектор сам запрашивает сообщения у Telegram. Публичный адрес для входящих запросов не нужен.

## Подготовьте бота и агента {#bot}

1. Создайте бота командой `/newbot` у [@BotFather](https://t.me/BotFather). Сохраните токен. Убедитесь, что у бота нет активного webhook и его сообщения не забирает другое приложение.
2. В Orpheus 0.24.0 или новее проверьте [профиль](../../configuration/profiles.md) и [шаблон](../../configuration/templates.md). Пример использует профиль `default` и шаблон `codex` с Linux и Python 3. Из песочницы должен открываться `https://api.telegram.org`.
3. Откройте [Настройки → Сервисы](../../configuration/secrets.md#services). Создайте прямой сервис с кодом `telegram`, укажите название и описание. Настройте поля по таблице. Сервис нужен для каждого запуска. Песочница проверяет бота перед скачиванием вложений, в том числе из истории. Если файлов нет, хук не обращается к Telegram.

| Поле сервиса | Имя переменной в песочнице | Значение |
| --- | --- | --- |
| Окружение → Адрес сервиса | `TELEGRAM_BOT_API_URL` | `https://api.telegram.org` |
| Учётные данные | `TELEGRAM_BOT_TOKEN` | Токен от BotFather |
| Окружение → Текст или Учётные данные | `TELEGRAM_PROXY_URL` | Необязательно. Прокси песочницы с адресом `http://`, `https://`, `socks5://` или `socks5h://` |

Настройте прокси песочницы отдельно от [прокси коннектора](../../reference/telegram.md#env-telegram-proxy-url). Если URL содержит пароль, сохраните его целиком в учётных данных.

При прямом подключении и для прокси `http://` достаточно Python 3. Для остальных прокси установите curl через пакетный менеджер ОС в шаблоне песочницы. Хук ищет curl в `/bin` и `/usr/bin`.

- Для `https://` проверьте, что в выводе `env PATH=/bin:/usr/bin curl --version` есть `HTTPS-proxy`. Песочница должна доверять сертификатам прокси и Bot API.
- Для `socks5://` имя сервера Telegram разрешает песочница. Выберите `socks5h://`, чтобы его разрешал прокси.

Для каждого бота создайте отдельный сервис. Его код задайте в [`files.service`](../../reference/telegram.md#workflow-files-service). В этом workflow Telegram по умолчанию токен из сервиса получает [только файловый хук](../../configuration/secrets.md#hook-secrets). В других интеграциях тот же сервис можно выбрать отдельно. Ограничьте круг пользователей, которые могут подключать его к агентам, в том числе через [задания Space](../../space/schedules.md#environment).

Чтобы агент мог отправлять сообщения от имени бота в другие чаты, добавьте тот же код в [`services`](../../reference/telegram.md#workflow-services) доверенного workflow. Например, укажите `services: [telegram]`, если других сервисов нет. Агент получает все права бота. [Список чатов](../../reference/telegram.md#workflow-allowed-chat-ids) ограничивает только входящие обращения. Вызов `getUpdates` или установка webhook из песочницы могут прервать опрос коннектора.

Выберите [запуск в Kubernetes](kubernetes.md) или выполните команды Docker Compose ниже. После запуска [откройте доступ по ID](#test).

## Настройте Docker Compose {#compose}

Откройте [пример](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram) в копии репозитория документации. Если репозиторий уже скачан, откройте `examples/telegram` и пропустите первый блок команд. Все команды ниже выполняйте из этой папки.

```sh
git clone https://github.com/orpheus-agents/orpheus-agents.github.io.git
cd orpheus-agents.github.io/examples/telegram
```

```sh
(umask 077 && cp -n .env.example .env)
mkdir -p workflows
cp -n assistant.md.example workflows/assistant.md
chmod a+rx workflows
chmod a+r workflows/assistant.md
openssl rand -hex 24
```

Заполните `.env`. Пароль из последней команды нужен для отдельной базы PostgreSQL, которую запустит Compose. Сохраните его вместе с резервной копией настроек. Токены храните только в закрытом `.env` и хранилище секретов.

| Переменная | Что указать |
| --- | --- |
| `POSTGRES_PASSWORD` | Сгенерированный пароль из шестнадцатеричных цифр |
| [`ORPHEUS_BASE_URL`](../../reference/telegram.md#env-orpheus-base-url) | Адрес API Orpheus, доступный из контейнера. Используйте HTTPS за пределами доверенной сети |
| [`ORPHEUS_API_KEY`](../../reference/telegram.md#env-orpheus-api-key) | Ключ из [списка ключей API](../../reference/environment.md#env-public-api-keys) |
| [`TELEGRAM_BOT_TOKEN`](../../reference/telegram.md#env-telegram-bot-token) | Тот же токен, что в сервисе `telegram` |
| [`TELEGRAM_LANGUAGE`](../../reference/telegram.md#env-telegram-language) | `ru` для служебных сообщений на русском, `en` для английского |

Если на этом компьютере уже работает [быстрый старт Compose](../../getting-started/launch.md), возьмите ключ из `examples/quickstart/.env`. Укажите `ORPHEUS_BASE_URL=http://api:8000` и добавьте в `examples/telegram/.env` строку `COMPOSE_FILE=compose.yaml:compose.quickstart.yaml`. Второй файл подключает коннектор к сети быстрого старта. В Windows разделите имена файлов точкой с запятой.

## Запустите коннектор в Compose {#start}

```sh
docker compose config --quiet
docker compose up -d --wait telegram-db
docker compose run --rm --no-deps telegram migrate up
docker compose run --rm --no-deps telegram validate
docker compose up -d --wait telegram
curl -fsS http://localhost:8082/readyz
```

`validate` проверяет настройки, маршруты, токен и отсутствие webhook через Telegram API.

Для проверки в CI без секретов заранее скачайте образ из примера Compose. Следующая команда проверяет файлы в [`WORKFLOWS_DIR`](../../reference/telegram.md#env-workflows-dir) и уникальность ID workflow без доступа к сети.

```sh
docker run --rm --pull=never --network none \
  -v "$PWD/workflows:/workflows:ro" -e WORKFLOWS_DIR=/workflows \
  retailcrm/orpheus-telegram:0.6.0 validate-workflows
```

## Разрешите первый запрос {#test}

1. Напишите боту `/id` в личном чате. Это единственная команда без доступа к агенту.
2. В `workflows/assistant.md` замените `allowed_user_ids: []` на `allowed_user_ids: [123456789]` со своим числовым ID. [Примените workflow](operations.md#reload).
3. Напишите «Ответь одним словом „готов“». Проверьте ответ в чате и запуск в [веб-интерфейсе](../../web/overview.md) в пространстве имён `telegram`.

[Проверьте результат](../../getting-started/first-task.md#telegram), затем [подключите группу или тему](workflow.md) и проверьте, кто может запускать агента.
