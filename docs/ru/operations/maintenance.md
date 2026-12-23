# Управление сервисами и обновление

Команды ниже рассчитаны на Mattermost. Если используете только Telegram, пропустите шаги Mattermost и уберите `mattermost` из списков сервисов. Перед остановкой ядра дождитесь доставки ответов и выполните `docker compose stop telegram` из `examples/telegram`. Поднимайте [ядро по списку сервисов](../getting-started/launch.md), затем [запускайте Telegram](../integrations/telegram/connect.md#start).

Команды ниже выполняются из каталога Compose-комплекта. Для кластера используйте [порядок обновления в Kubernetes](kubernetes.md#upgrade).

Для отдельного проекта Telegram используйте [инструкцию обновления коннектора](../integrations/telegram/operations.md#reload).

```sh
docker compose ps -a
docker compose logs --tail=100 api worker mattermost
docker compose stop
docker compose up -d
```

`ps -a` показывает и завершённые миграции. `stop` останавливает контейнеры, `down` также удаляет контейнеры и сеть. Volume БД сохраняется без флага `-v`.

## Обновление

1. Включите [`draining: true`](../reference/mattermost.md#workflow-draining) в workflows и примените их.
2. Остановите приём задач своими коннекторами. Для ревью [GitLab](../integrations/gitlab/operations.md) и [GitHub](../integrations/github/connect.md#results) выполните `docker compose stop review` в каталоге каждого подключённого примера. Принятые запуски продолжатся в Orpheus.
3. Дождитесь завершения активных задач Orpheus и доставки результатов Mattermost.
4. Сделайте резервную копию БД и конфигурации.
5. Проверьте резервные копии [ключей шифрования](backup.md) для данных сессий и секретов сервисов.
6. Измените версии образов в [`.env`](../getting-started/requirements.md#settings).
7. Остановите прикладные сервисы, скачайте образы, выполните миграции и запустите сервисы:

```sh
docker compose stop mattermost web worker api
docker compose pull
docker compose run --rm migrate
docker compose up -d --force-recreate api worker mattermost web
```

8. Проверьте [`/ready`](monitoring.md), [`/readyz`](monitoring.md), вход в web и тестовую задачу. Снимите [`draining`](../reference/mattermost.md#workflow-draining) и возобновите приём событий. В каждом каталоге ревью выполните `docker compose up -d review` и проверьте публикацию результатов.

Обычный `restart` не перечитывает изменённое окружение Compose. Для этого пересоздайте контейнеры. При обновлении настроек профиля или шаблона учтите [ревизию workflow](../integrations/mattermost/reload.md).

При неуспешной миграции изучите её ошибку до запуска приложений. Откат образа сам по себе не откатывает БД.
