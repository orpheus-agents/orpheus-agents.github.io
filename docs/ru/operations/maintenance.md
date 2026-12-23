# Управление сервисами и обновление

Выполняйте команды ядра из `examples/quickstart`. Для кластера используйте [инструкцию по Kubernetes](kubernetes.md#upgrade).

Перед перезапуском ядра дождитесь доставки ответов и остановите подключённых ботов. Для Telegram выполните `docker compose stop telegram` из `examples/telegram`, для Mattermost — `docker compose stop mattermost` из `examples/quickstart`.

```sh
docker compose ps -a
docker compose logs --tail=100 api worker
docker compose stop web worker api db
docker compose up -d --wait db api worker web
```

После запуска ядра выполните `docker compose up -d --wait telegram` из `examples/telegram` или `docker compose up -d --wait mattermost` из `examples/quickstart`.

`ps -a` показывает и завершённые миграции. `stop` останавливает контейнеры, `down` также удаляет контейнеры и сеть. Volume БД сохраняется без флага `-v`.

## Обновление

1. Включите `draining: true` и примените workflow [Telegram](../integrations/telegram/operations.md#reload) или [Mattermost](../integrations/mattermost/reload.md).
2. Остановите приём задач своими коннекторами. Для ревью [GitLab](../integrations/gitlab/operations.md) и [GitHub](../integrations/github/connect.md#results) выполните `docker compose stop review` в каталоге каждого подключённого примера. Принятые запуски продолжатся в Orpheus.
3. Дождитесь окончания работы и доставки ответов. Остановите подключённых ботов командами выше.
4. Сделайте резервную копию БД и конфигурации.
5. Проверьте резервные копии [ключей шифрования](backup.md) для данных сессий и секретов сервисов.
6. Измените версии образов в [`.env`](../getting-started/requirements.md#settings).
7. Остановите прикладные сервисы, скачайте образы, выполните миграции и запустите сервисы:

```sh
docker compose stop web worker api
docker compose pull db migrate api worker web
docker compose run --rm migrate
docker compose up -d --force-recreate --wait api worker web
```

8. Проверьте [готовность ядра](monitoring.md) и вход в Web. Снимите `draining`. Для Mattermost выполните `docker compose pull mattermost` и `docker compose up -d --force-recreate --wait mattermost` из `examples/quickstart`. Для Telegram [обновите образ](../integrations/telegram/operations.md#image) или [запустите прежнюю версию](../integrations/telegram/connect.md#start) из `examples/telegram`.
9. Проверьте [тестовую задачу](../getting-started/first-task.md). В каждом каталоге ревью выполните `docker compose up -d review` и проверьте публикацию результатов.

Обычный `restart` не перечитывает изменённое окружение Compose. Для этого пересоздайте контейнеры. При обновлении настроек профиля или шаблона учтите [ревизию workflow](../integrations/mattermost/reload.md).

При неуспешной миграции изучите её ошибку до запуска приложений. Откат образа сам по себе не откатывает БД.
