# Telegram в Kubernetes

Запустите [ядро и веб-интерфейс](../../getting-started/kubernetes.md), [настройте агента](../../getting-started/mattermost.md#agent) и [создайте бота и сервис Telegram](connect.md#bot). Mattermost для этого не нужен. Если бот уже работает в Compose, остановите его до запуска в кластере.

## Подготовьте базу и настройки {#prepare}

Создайте отдельную пустую базу PostgreSQL 16 для коннектора. Можно использовать сервер ядра. Назначьте отдельную роль владельцем базы и дайте ей `USAGE` и `CREATE` на схему для миграций. Не указывайте базу ядра в настройках коннектора.

Откройте [каталог примера](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram/kubernetes) в [копии репозитория](../../getting-started/requirements.md#download). Выполняйте команды из `examples/telegram/kubernetes`. В примере ядро работает в том же пространстве имён `orpheus`. Проверьте контекст и [ограничьте доступ](../../operations/kubernetes.md#access).

Используйте пространство имён ядра. Если оно называется иначе, замените `-n orpheus` на `-n ИМЯ_ПРОСТРАНСТВА` во всех командах установки, диагностики, остановки и обновления. Адрес `http://orpheus-api:8000` указывает на сервис в пространстве имён коннектора.

```sh
kubectl config current-context
(umask 077 && cp -n .env.example .env)
mkdir -p workflows
cp -n ../assistant.md.example workflows/assistant.md
```

Заполните `.env`. Пишите по одной переменной на строку без кавычек. Храните токены и пароли отдельно от workflow, он попадает в ConfigMap.

| [Переменная](../../reference/telegram.md#environment) | Значение |
| --- | --- |
| `DATABASE_URL` | Строка подключения к базе Telegram из подов. Сохраните параметры TLS провайдера. Подключайтесь напрямую или через пул в режиме сессии. Оставьте одно дополнительное соединение для блокировки |
| `ORPHEUS_API_KEY` | Ключ API ядра. Для быстрого старта скопируйте только этот ключ из `examples/quickstart/kubernetes/.env` |
| `TELEGRAM_BOT_TOKEN` | Токен из [сервиса Telegram](connect.md#bot) |
| `TELEGRAM_LANGUAGE` | `ru` или `en` для сообщений коннектора |

Если ядро находится в другой сети, измените [`ORPHEUS_BASE_URL`](../../reference/telegram.md#env-orpheus-base-url) в `telegram.yaml`. По умолчанию используется `http://orpheus-api:8000`. За пределами доверенной сети используйте HTTPS. Разрешите коннектору и песочницам исходящие запросы к `api.telegram.org`. Публичный Ingress не нужен.

```sh
kubectl -n orpheus create secret generic orpheus-telegram --from-env-file=.env
```

## Выполните миграции {#migrate}

```sh
kubectl -n orpheus create -f migrate.yaml
kubectl -n orpheus wait --for=condition=complete job/orpheus-telegram-migrate --timeout=180s
```

Дождитесь успешного завершения Job. При таймауте проверьте `kubectl -n orpheus describe job orpheus-telegram-migrate` и `kubectl -n orpheus logs job/orpheus-telegram-migrate`. Если Job завершился ошибкой, исправьте причину, при необходимости [замените Secret](#secret), удалите неуспешный Job и повторите миграции.

## Запустите бота и применяйте workflow {#start}

```sh
kubectl -n orpheus apply -k .
kubectl -n orpheus rollout status deployment/orpheus-telegram --timeout=180s
```

При первом запуске [отправьте `/id` и разрешите свой ID](connect.md#test). После изменения `workflows/assistant.md` повторите обе команды выше. Для дополнительных [маршрутов](workflow.md) перечислите новые файлы в `kustomization.yaml`. При изменении содержимого Kustomize обновит имя ConfigMap и запустит замену пода.

Если под не готов, проверьте [журнал и события](../../operations/kubernetes.md#check). Для локальной проверки [состояния и метрик](operations.md#probes) оставьте перенаправление порта открытым и запросите `http://localhost:8082/readyz` и `http://localhost:8082/metrics` из другого терминала.

```sh
kubectl -n orpheus logs deployment/orpheus-telegram --tail=100
kubectl -n orpheus port-forward deployment/orpheus-telegram 8082:8080
```

## Замените Secret {#secret}

Обновите **весь** `.env` коннектора. При смене токена обновите и [сервис бота](connect.md#bot) в Orpheus. Первую команду выполните для замены Secret. Перезапускайте только работающий Deployment.

```sh
kubectl -n orpheus create secret generic orpheus-telegram --from-env-file=.env --dry-run=client -o yaml \
  | kubectl -n orpheus replace -f -
kubectl -n orpheus rollout restart deployment/orpheus-telegram
kubectl -n orpheus rollout status deployment/orpheus-telegram --timeout=180s
```

## Остановите или обновите коннектор {#upgrade}

Остановите приём новых задач через [`draining: true`](../../reference/telegram.md#workflow-draining), [примените workflow](#start) и дождитесь завершения работы и доставки ответов. Перед обновлением сохраните [резервную копию](../../operations/backup.md).

```sh
kubectl -n orpheus scale deployment orpheus-telegram --replicas=0
kubectl -n orpheus wait --for=delete pod -l app=orpheus-telegram --timeout=180s
```

### Обновите остановленный коннектор {#upgrade-stopped}

Убедитесь, что у `orpheus-telegram` нет работающих подов. До успешного завершения миграций не применяйте Deployment.

Для обновления укажите один тег образа в `migrate.yaml` и `telegram.yaml`. Сохраните логи завершённого Job, выполните `kubectl -n orpheus delete job orpheus-telegram-migrate` и [повторите миграции](#migrate). При ошибке оставьте коннектор остановленным.

### Возобновите работу {#resume}

Для возобновления работы дождитесь готовности ядра, снимите `draining` и [примените манифесты](#start). Оставьте одну реплику и стратегию `Recreate`, чтобы два процесса не опрашивали одного бота. Проверьте [первую задачу](../../getting-started/first-task.md#telegram).
