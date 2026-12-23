---
prev: false
---

# Настройка агента и запуск бота

После запуска через [Docker Compose](launch.md) или [Kubernetes](kubernetes.md) откройте `http://localhost:8085`. Используйте именно `localhost`. При обращении через `127.0.0.1` браузерные изменения отклоняются из-за несовпадения [публичного адреса](../reference/environment.md#env-orpheus-public-url).

## Подготовьте агента {#agent}

В **Настройки → LLM-аккаунты** создайте аккаунт Codex с режимом **API-ключ** и введите ключ провайдера. Затем в **Настройки → Профили** создайте активный профиль `default`, выберите этот аккаунт и укажите модель `gpt-6-sol` или другую доступную вашему аккаунту. [Настройка профилей](../configuration/profiles.md).

В разделе **Настройки → Шаблоны** нажмите **Добавить шаблон** и зарегистрируйте `codex`, собранный в вашем проекте AgentBox. Оставьте тег пустым, а шаблон активным. При регистрации проверяется тег `default`. [Подробнее о регистрации](../configuration/templates.md#register).

Для **Telegram** перейдите к [настройке сервиса бота](../integrations/telegram/connect.md#bot). После неё выберите [Compose](../integrations/telegram/connect.md#compose) или [Kubernetes](../integrations/telegram/kubernetes.md). Дальнейшие шаги на этой странице нужны только для Mattermost.

## Подключите Mattermost {#mattermost}

До запуска коннектора откройте [Настройки → Сервисы](../configuration/secrets.md#services). Добавьте сервис с кодом `mattermost`, названием и описанием. В поле **Способ передачи** выберите **Напрямую**. Укажите тот же HTTPS-адрес, что и в workflow. Задайте для `MATTERMOST_URL` источник «Адрес сервиса». В разделе **Учётные данные** укажите имя ENV `MATTERMOST_BOT_TOKEN` и тот же токен бота, что и в `.env`. [Файловые хуки](../integrations/mattermost/connect.md) используют сохранённый сервис.

## Проверьте workflow {#workflow}

Добавьте бота в команду и тестовый канал Mattermost. Проверьте [файл workflow](requirements.md#download) для выбранного способа запуска.

- [`profile: default`](../reference/mattermost.md#workflow-profile) выбирает [профиль из БД](../configuration/profiles.md).
- [`sandbox_template: codex`](../reference/mattermost.md#workflow-sandbox-template) выбирает шаблон AgentBox.
- [`mattermost.base_url`](../reference/mattermost.md#workflow-mattermost-base-url) содержит доступный HTTPS-адрес Mattermost.
- [`reconcile_from`](../reference/mattermost.md#workflow-reconcile-from) фиксирует начало обработки сообщений. `init.py` подставляет время создания конфигурации в UTC. Сообщения до этой точки не запускают задачи.

## Запустите коннектор {#start}

Используйте команды для своего способа запуска.

### Docker Compose

```sh
docker compose run --rm --no-deps mattermost validate
docker compose up -d mattermost
curl -fsS http://localhost:8081/readyz
```

### Kubernetes

Оставьте проброс порта открытым. Во втором терминале перейдите в `examples/quickstart/kubernetes`. Успешный запуск означает, что коннектор прошёл [проверку готовности](../operations/monitoring.md).

```sh
kubectl -n orpheus apply -k bot
kubectl -n orpheus rollout status deployment/orpheus-mattermost --timeout=180s
```

## Отправьте сообщение

В тестовом канале отправьте новое сообщение с упоминанием имени бота:

```text
@orpheus Составь короткий план проверки отчёта по продажам.
```

Используйте фактическое имя своего бота. Коннектор определяет его по токену. Если ответа нет, проверьте [диагностику](../operations/troubleshooting.md).

Далее: [проверка результата](first-task.md).
