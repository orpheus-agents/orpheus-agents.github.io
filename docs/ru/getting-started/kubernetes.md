---
prev:
  text: Подготовка окружения и доступов
  link: /ru/getting-started/requirements
---

# Запуск в Kubernetes

[Подготовьте конфигурацию](requirements.md#download) и откройте каталог [`examples/quickstart/kubernetes`](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/quickstart/kubernetes). Команды используют встроенный в `kubectl` Kustomize. В конце этого шага вы сможете открыть Web без домена, балансировщика и TLS-сертификата.

::: warning Только для изолированного стенда
В быстром старте включён [анонимный доступ](../operations/sso.md). Любой, кто может подключиться к Web или API, сможет читать историю и менять настройки. Отдельный namespace и ClusterIP сами по себе [не изолируют трафик](https://kubernetes.io/docs/concepts/services-networking/network-policies/) внутри кластера. Для общего кластера сначала [подготовьте доступ и SSO](../operations/kubernetes.md#access).
:::

## Подготовьте базу и доступы {#database}

Подготовьте пустую БД PostgreSQL 16, доступную из кластера. Пользователю миграций нужны права на создание таблиц и индексов в схеме `public`. Если провайдер ограничивает установку расширений, попросите администратора заранее включить `pg_trgm` в схеме `public` этой БД.

В `.env` заполните [`DATABASE_URL`](../reference/environment.md#env-database-url) строкой подключения от провайдера. Сохраните параметры TLS. В примере один пользователь для миграций, API и worker. Укажите адрес, доступный из подов. Значения в файле записывайте без кавычек, по одной переменной на строку.

Проверьте контекст и убедитесь, что это тестовый кластер. Понадобятся права на создание namespace и ресурсов в нём, чтение логов и проброс порта.

```sh
kubectl config current-context
kubectl version
```

Создайте отдельный namespace и [Secret](https://kubernetes.io/docs/concepts/configuration/secret/) с настройками из `.env`. Если администратор уже выделил пустой namespace, пропустите первую команду и подставляйте его имя вместо `orpheus` после `-n`.

```sh
kubectl create namespace orpheus
kubectl -n orpheus create secret generic orpheus --from-env-file=.env
```

## Выполните миграции {#migrate}

```sh
kubectl -n orpheus create -f migrate.yaml
kubectl -n orpheus wait --for=condition=complete job/orpheus-migrate --timeout=180s
```

Продолжайте только после успешного завершения Job. При таймауте проверьте состояние и причину ошибки.

```sh
kubectl -n orpheus describe job orpheus-migrate
kubectl -n orpheus logs job/orpheus-migrate
```

Если Job ещё работает, дождитесь результата. Если он завершился с ошибкой, устраните причину и при необходимости [обновите Secret](../operations/kubernetes.md#config). Удалите завершившийся Job командой `kubectl -n orpheus delete job orpheus-migrate` и повторите шаг.

## Запустите Orpheus {#start}

```sh
kubectl -n orpheus apply -k .
kubectl -n orpheus rollout status deployment/orpheus-api --timeout=180s
kubectl -n orpheus rollout status deployment/orpheus-worker --timeout=180s
kubectl -n orpheus rollout status deployment/orpheus-web --timeout=180s
kubectl -n orpheus get pods
```

У API, worker и Web в столбце `READY` должно быть `1/1`. Для миграций ожидается статус `Completed`. Если запуск задерживается, [проверьте события и логи](../operations/kubernetes.md#check).

## Откройте веб-интерфейс {#web}

```sh
kubectl -n orpheus port-forward service/orpheus-web 8085:8080
```

Оставьте терминал открытым. Перейдите к [настройке агента и запуску бота](mattermost.md). Если под Web перезапустился, повторите [проброс порта](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/).

Для Telegram после [настройки агента](mattermost.md#agent) используйте [отдельный комплект манифестов](../integrations/telegram/kubernetes.md). Команды запускайте во втором терминале.
