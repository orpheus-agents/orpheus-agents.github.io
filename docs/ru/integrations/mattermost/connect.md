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

В [настройках сервиса](../../configuration/secrets.md#services) свяжите `MATTERMOST_URL` с адресом сервиса. Укажите для токена бота имя ENV `MATTERMOST_BOT_TOKEN`. Выберите прямую передачу или [брокер](../../configuration/secrets.md#broker) с авторизацией Bearer.

Для каждого бота создайте отдельный сервис. В [`files.service`](../../reference/mattermost.md#workflow-files-service) выберите его код. У всех ботов имена обеих ENV клиента должны совпадать.

В [Space](../../space/schedules.md#environment) сервис доступен каждому, кто может редактировать задание. Выбрав его, пользователь даст агенту права бота на чтение и публикацию независимо от настроек workflow Mattermost.

Идентификатор и имя бота определяются по токену. Workflow одного бота должны использовать одно имя переменной токена. Для разных ботов можно настроить независимые наборы workflows.

Проверка: `docker compose run --rm --no-deps mattermost validate`, затем запуск и запрос [`/readyz`](../../operations/monitoring.md). [`validate`](reload.md) проверяет локальную конфигурацию. Доступность сервера и токен проверяются при запуске.

[Управление ботами Mattermost](https://developers.mattermost.com/integrate/reference/bot-accounts/) · [Быстрый старт](../../getting-started/mattermost.md)
