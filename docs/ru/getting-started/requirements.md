---
next: false
---

# Подготовка окружения и доступов

Выберите Telegram или Mattermost. Вы запустите бота и проверите его работу в веб-интерфейсе Orpheus. Если ядро уже работает, переходите к [подключению Telegram](../integrations/telegram/connect.md) или [Mattermost](../integrations/mattermost/connect.md).

## Выберите способ запуска {#choose}

Для обоих вариантов установите Git и Python 3. Выполните команды на компьютере, с которого будете управлять установкой.

| Способ | Что подготовить |
| --- | --- |
| [Docker Compose](launch.md) | Работающий [Docker с Compose](https://docs.docker.com/engine/install/) версии 2.24 или новее. PostgreSQL входит в комплект |
| [Kubernetes](kubernetes.md) | Изолированный тестовый кластер, [kubectl с Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/) и отдельная база PostgreSQL 16 с расширением `pg_trgm` |

Для первого знакомства на своём компьютере проще использовать Compose. Если у команды есть кластер, в Kubernetes можно проверить доступ к своей БД и внешним сервисам без настройки домена.

## Подготовьте сервисы

1. Создайте проект AgentBox и получите [API-ключ](https://docs.agentbox.ru/ru/quickstart/api-key/). [Соберите шаблон в этом проекте](https://docs.agentbox.ru/ru/templates/) с Codex CLI и Python 3.9 или новее. В примерах используется alias `codex` с тегом `default`. Публичный шаблон другого проекта зарегистрировать в Orpheus нельзя.
2. Подготовьте API-ключ провайдера модели. В примере используется `gpt-6-sol`.

**Telegram.** Создайте бота у [@BotFather](https://t.me/BotFather) и сохраните токен. Для [Kubernetes](../integrations/telegram/kubernetes.md#prepare) подготовьте вторую базу PostgreSQL на том же сервере или отдельно. В Compose база коннектора входит в комплект.

**Mattermost.** Подготовьте сервер Mattermost с HTTPS-адресом. Коннектору нужен доступ к этому серверу для обмена сообщениями, а песочницам AgentBox — для скачивания вложений и отправки созданных агентом файлов. Если сервера нет, разверните его по [инструкции ниже](#если-mattermost-еще-не-установлен). Создайте бота по [инструкции подключения](../integrations/mattermost/connect.md) и сохраните его токен.

## Скачайте комплект {#download}

```sh
git clone https://github.com/orpheus-agents/orpheus-agents.github.io.git
cd orpheus-agents.github.io/examples/quickstart
```

Выберите один вариант. Дальше выполняйте команды из его рабочего каталога.

| Способ | Команда инициализации | Рабочий каталог | Workflow Mattermost |
| --- | --- | --- | --- |
| Docker Compose | `python3 init.py` | `examples/quickstart` | `workflows/assistant.md` |
| Kubernetes | `python3 init.py --kubernetes`, затем `cd kubernetes` | `examples/quickstart/kubernetes` | `bot/workflows/assistant.md` |

Скрипт создаёт `.env`, [`orpheus.toml`](../configuration/profiles.md) и [workflow](../integrations/mattermost/workflow.md). Он генерирует API-ключ Orpheus, ключ шифрования и для Compose пароль БД. Существующие файлы не перезаписывает.

## Заполните настройки {#settings}

В `.env` задайте [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key). Сохраните [резервную копию ключа шифрования](../operations/backup.md) в защищённом хранилище. Не публикуйте `.env`.

**Telegram.** Оставьте `MATTERMOST_BOT_TOKEN` пустым. Файл workflow Mattermost не понадобится. После запуска ядра настройте коннектор в отдельном каталоге для [Compose](../integrations/telegram/connect.md#compose) или [Kubernetes](../integrations/telegram/kubernetes.md).

**Mattermost.** Задайте [`MATTERMOST_BOT_TOKEN`](../integrations/mattermost/connect.md) в `.env`. В файле workflow замените `https://chat.example.com` в [`mattermost.base_url`](../reference/mattermost.md#workflow-mattermost-base-url) на HTTPS-адрес вашего сервера Mattermost.

## Если Mattermost ещё не установлен

На Linux-сервере с Docker скачайте официальный комплект:

```sh
git clone https://github.com/mattermost/docker.git mattermost-server
cd mattermost-server
cp env.example .env
mkdir -p volumes/app/mattermost/{config,data,logs,plugins,client/plugins,bleve-indexes}
sudo chown -R 2000:2000 volumes/app/mattermost
```

В [`.env`](https://docs.mattermost.com/deployment-guide/server/deploy-containers) задайте [`DOMAIN`](https://docs.mattermost.com/deployment-guide/server/deploy-containers), пароль PostgreSQL и фиксированный [`MATTERMOST_IMAGE_TAG`](https://docs.mattermost.com/deployment-guide/server/deploy-containers). Запустите сервисы:

```sh
docker compose -f docker-compose.yml -f docker-compose.without-nginx.yml up -d
```

Направьте HTTPS reverse proxy вашего домена на порт 8065. Сохраните WebSocket-подключения. Откройте сайт, создайте администратора, команду и тестовый канал. Затем создайте бота по следующей инструкции. Подробности TLS и сетевых настроек приведены в [руководстве Mattermost](https://docs.mattermost.com/deployment-guide/server/deploy-containers).

Продолжите по выбранной инструкции — [Docker Compose](launch.md) или [Kubernetes](kubernetes.md).
