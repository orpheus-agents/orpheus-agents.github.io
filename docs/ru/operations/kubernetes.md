# Развёртывание в Kubernetes

Для пробного запуска используйте [быстрый старт](../getting-started/kubernetes.md). Для постоянной установки возьмите [те же манифесты](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/quickstart/kubernetes) за основу. Команды ниже выполняйте из `examples/quickstart/kubernetes` в контексте нужного кластера. Если используете свой namespace, во всех командах замените `-n orpheus` на `-n ИМЯ_ПРОСТРАНСТВА`.

## Что развёрнуто в кластере

| Ресурс | Назначение |
| --- | --- |
| Job `orpheus-migrate` | Обновляет схему существующей PostgreSQL перед запуском приложений |
| Deployment и Service `orpheus-api` | Принимают запросы от Web и коннектора на порту 8000 |
| Deployment `orpheus-worker` | Выполняет задачи через AgentBox. Входящий порт не требуется |
| Deployment и Service `orpheus-web` | Обслуживают браузер на порту 8080 и проксируют запросы к API |
| Deployment `orpheus-mattermost` | Получает сообщения от Mattermost и публикует ответы. Запускается отдельно после настройки агента |

Для [Telegram](../integrations/telegram/kubernetes.md) используйте отдельный каталог `examples/telegram/kubernetes`. В нём Job `orpheus-telegram-migrate` и Deployment `orpheus-telegram`. Для них нужны отдельные БД и Secret. В командах ниже пропускайте шаги Mattermost, если его не запускали.

Базу и резервное копирование предоставляет ваша инфраструктура. Подойдёт управляемая БД или собственный PostgreSQL с [правами для миграций](../getting-started/kubernetes.md#database). Агент работает в песочнице AgentBox за пределами кластера.

## Настройте доступ до запуска {#access}

1. Разрешите ядру и миграциям доступ к БД, API и worker — к AgentBox. Проверьте DNS, маршруты и сертификаты. Откройте коннекторам доступ к API Orpheus и соответствующему мессенджеру, для Telegram также к его БД. Проверьте доступ из песочниц к [Mattermost](../integrations/mattermost/files.md) или [Telegram](../integrations/telegram/kubernetes.md#prepare). Для импорта файлов в активный запуск коннектору нужен доступ к AgentBox.
2. Ограничьте входящий трафик средствами кластера. Оставьте API, системный порт 9100, порт проверок коннектора и PostgreSQL во внутренней сети. Разрешите доступ к ним только нужным клиентам и системам мониторинга.
3. В `api.yaml` замените анонимный режим на [SAML](sso.md), подключите файлы IdP, сертификат и закрытый ключ. Задайте [`ORPHEUS_PUBLIC_URL`](../reference/environment.md#env-orpheus-public-url) равным внешнему HTTPS-адресу Web. Ограничьте состав пользователей на стороне IdP.
4. Направьте трафик с домена через принятый в кластере Gateway или Ingress на `orpheus-web:8080`. Используйте [настройки HTTPS и SSE](network.md). Для [HTTP-брокера](../configuration/secrets.md#broker) нужен отдельный домен и процесс. В базовый комплект он не входит.

DNS, сертификаты, способ выпуска внешнего адреса и доступ к управляемой БД зависят от платформы. Храните настройки своего кластера в [отдельном слое Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/). Если используете его, передавайте `-k` путь к этому каталогу при каждом применении.

## Примените конфигурацию {#config}

Храните [секреты](https://kubernetes.io/docs/concepts/configuration/secret/) в принятом в компании хранилище. Ограничьте права на чтение Secret и создание подов, проверьте шифрование данных в кластере. Сохраните [ключи шифрования Orpheus](backup.md) при смене кластера или восстановлении БД.

| Изменение | Как применить |
| --- | --- |
| [`orpheus.toml`](../configuration/profiles.md) или общие [переменные API и worker](../reference/environment.md) | Обновите файл или `kustomization.yaml` и выполните `kubectl -n orpheus apply -k .` |
| [Workflow Mattermost](../integrations/mattermost/reload.md) | Измените `bot/workflows/assistant.md`. Для новых файлов дополните список в `bot/kustomization.yaml`. Выполните `kubectl -n orpheus apply -k bot` |
| Telegram | [Примените workflow](../integrations/telegram/kubernetes.md#start) или [замените Secret](../integrations/telegram/kubernetes.md#secret) из каталога Telegram |
| Пароль БД ядра, токен Mattermost или ключ ядра | Обновите Secret `orpheus` и перезапустите использующие его Deployment. При смене токена бота [обновите также сервис](../integrations/mattermost/reload.md) |

Kustomize добавляет к имени ConfigMap хеш содержимого. При изменении файла Deployment получает новую ссылку и заменяет поды. Значения Secret в переменных окружения [перечитываются при запуске контейнера](https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/).

Если Secret создан из `.env` по быстрому старту, обновите **весь** файл с сохранением остальных ключей. Первая команда заменяет содержимое Secret. Вторую выполните только для запущенного Mattermost. Если меняете ключ API ядра, обновите его и в [Secret Telegram](../integrations/telegram/kubernetes.md#secret).

```sh
kubectl -n orpheus create secret generic orpheus --from-env-file=.env --dry-run=client -o yaml \
  | kubectl -n orpheus replace -f -
kubectl -n orpheus rollout restart deployment/orpheus-mattermost
```

## Проверьте работу {#check}

```sh
kubectl -n orpheus get pods,services,jobs
kubectl -n orpheus get events --sort-by=.metadata.creationTimestamp
kubectl -n orpheus logs deployment/orpheus-api --tail=100
kubectl -n orpheus logs deployment/orpheus-worker --tail=100
kubectl -n orpheus logs -l 'app in (orpheus-mattermost,orpheus-telegram)' --prefix --tail=100
```

Если под не запускается, выполните `kubectl -n orpheus describe pod ИМЯ_ПОДА`. Если контейнер перезапускался, добавьте `--previous` к команде чтения логов пода.

У API проверка готовности обращается к `/ready`, проверка процесса — к `/health`. У коннектора это `/readyz` и `/healthz`. У worker нет HTTP-проверки. Убедитесь, что [тестовая задача](../getting-started/first-task.md) завершилась и ответ дошёл в чат. Для сбора [метрик](monitoring.md#service-metrics) настройте внутренний доступ к системному порту.

Соблюдайте [ограничения на число реплик](scaling.md). Для одного бота оставьте одну реплику и стратегию [Recreate](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#recreate-deployment). При обновлении Deployment старый под завершится перед запуском нового.

## Остановите приложения {#stop}

Включите `draining: true` для подключённых ботов и примените workflow [Mattermost](#config) или [Telegram](../integrations/telegram/kubernetes.md#start). Остановите приём задач из других источников. Дождитесь окончания запусков и доставки ответов. Перед обновлением сделайте [резервную копию](backup.md).

Остановите каждый установленный коннектор. Для Telegram выполните `kubectl -n orpheus scale deployment orpheus-telegram --replicas=0`, для Mattermost — `kubectl -n orpheus scale deployment orpheus-mattermost --replicas=0`. Затем остановите ядро.

```sh
kubectl -n orpheus wait --for=delete pod -l 'app in (orpheus-mattermost,orpheus-telegram)' --timeout=180s
kubectl -n orpheus scale deployment orpheus-web orpheus-worker orpheus-api --replicas=0
kubectl -n orpheus get pods
```

Убедитесь, что поды приложений завершились. БД, Secret и ConfigMap сохранятся. Для запуска без обновления верните нужное число реплик API, worker и Web. Дождитесь их готовности, снимите `draining` и примените конфигурацию бота с одной репликой.

## Обновите версию {#upgrade}

1. [Остановите приложения](#stop). Укажите один и тот же тег образа ядра в `migrate.yaml`, `api.yaml` и `worker.yaml`. Обновите образы в `web.yaml` и `bot/mattermost.yaml`.
2. Сохраните логи предыдущей миграции. Убедитесь, что Job завершён, и удалите его командой `kubectl -n orpheus delete job orpheus-migrate`. Иначе результат прошлого запуска можно принять за успешное обновление.
3. [Выполните миграции](../getting-started/kubernetes.md#migrate). При ошибке оставьте приложения остановленными и проверьте состояние БД. Возврат старого образа сам по себе не откатывает схему.
4. [Запустите API, worker и Web](../getting-started/kubernetes.md#start). Проверьте SSO. Для [Telegram](../integrations/telegram/kubernetes.md#upgrade-stopped) выполните его миграции при смене версии. Снимите `draining` и примените манифесты [Telegram](../integrations/telegram/kubernetes.md#start) или [Mattermost](../getting-started/mattermost.md#start). Проверьте ответ в чате и возобновите приём задач.
