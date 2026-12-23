---
next:
  text: Настройка агента и запуск бота
  link: /ru/getting-started/mattermost
---

# Запуск через Docker Compose

[Подготовьте конфигурацию](requirements.md#download) и откройте каталог `examples/quickstart`. Убедитесь, что Docker запущен. [Комплект Compose](https://github.com/orpheus-agents/orpheus-agents.github.io/blob/main/examples/quickstart/compose.yaml) поднимет PostgreSQL и выполнит миграции перед запуском API и worker.

```sh
docker compose config --quiet
docker compose pull db migrate api worker web
docker compose up -d --wait db api worker web
curl -fsS http://localhost:9100/ready
```

Проверьте состояние сервисов:

```sh
docker compose ps -a
```

Флаг `-a` включает в вывод завершившиеся контейнеры, чтобы можно было проверить результат `migrate`. Сравните состояния с таблицей:

| Сервис | Результат проверки |
| --- | --- |
| `db`, `api` | Healthy |
| `migrate` | Завершён с кодом 0 |
| `worker`, `web` | Running |

API доступен на порту 8000. Веб-интерфейс доступен локально, включая управление шаблонами. Все опубликованные порты привязаны к `127.0.0.1`. Для удалённого сервера используйте SSH-туннель или настройте [HTTPS и SSO](../operations/network.md).

Перейдите к [настройке агента и запуску бота](mattermost.md).

К этому же стенду можно [подключить Telegram](../integrations/telegram/connect.md#compose). Коннектор запускается отдельным Compose-проектом. Без токена Mattermost запускайте только сервисы из команды выше. Команда `docker compose up` без списка сервисов запустит и Mattermost.
