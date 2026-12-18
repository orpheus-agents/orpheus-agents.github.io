# Подключение бота

Коннектор связывает треды Mattermost с сессиями Orpheus и возвращает сообщения и файлы в исходный тред.

## Создайте бота

1. Включите создание bot accounts в настройках интеграций Mattermost.
2. Откройте Integrations → Bot Accounts и создайте бота с понятным именем, например `orpheus`.
3. Сохраните выданный токен в [`.env`](../../getting-started/launch.md#заполните-настроики) как `MATTERMOST_BOT_TOKEN`.
4. Укажите адрес Mattermost и имя переменной токена в workflow.
5. Добавьте бота в нужную команду и каналы. Для приватных каналов сначала настройте и загрузите [подходящий workflow](channels.md#приватные-каналы).

```yaml
mattermost:
  base_url: https://chat.example.com
  token_env: MATTERMOST_BOT_TOKEN
```

Коннектор подключается к Mattermost напрямую. Передайте ему токен бота. Для скачивания и отправки файлов настройте [сервис](../../configuration/secrets.md#services) того же бота с тем же адресом сервера. В быстром старте это `mattermost`. Файловые хуки проверяют ID бота даже при запуске без вложений.

Сервис должен передавать `MATTERMOST_URL` и `MATTERMOST_BOT_TOKEN`. Для `direct` задайте токен у worker. Для [доступа через брокер](../../configuration/secrets.md#broker) передайте токен брокеру, задайте `delivery = "broker"` и `broker = { auth = "bearer" }`. Уберите имя источника из [`HARNESS_ENV_ALLOWLIST`](../../reference/environment.md#env-harness-env-allowlist) на API и worker, если добавляли его туда.

Для каждого дополнительного бота создайте отдельный сервис. В его workflow укажите код сервиса в [`files.service`](../../reference/mattermost.md#workflow-files-service). Если исходная переменная называется иначе, используйте `credentials.bot = { env = "SUPPORT_BOT_TOKEN", as = "MATTERMOST_BOT_TOKEN" }`.

В [Space](../../space/schedules.md#environment) сервис доступен каждому, кто может редактировать задание. Выбрав его, пользователь даст агенту права бота на чтение и публикацию независимо от настроек workflow Mattermost.

Идентификатор и имя бота определяются по токену. Workflow одного бота должны использовать одно имя переменной токена. Для разных ботов можно настроить независимые наборы workflows.

Проверка: `docker compose run --rm --no-deps mattermost validate`, затем запуск и запрос [`/readyz`](../../operations/monitoring.md). [`validate`](reload.md) проверяет локальную конфигурацию. Доступность сервера и токен проверяются при запуске.

[Управление ботами Mattermost](https://developers.mattermost.com/integrate/reference/bot-accounts/) · [Быстрый старт](../../getting-started/mattermost.md)
