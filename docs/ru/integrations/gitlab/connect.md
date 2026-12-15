# Подключение ревью GitLab MR

[Коннектор ревью GitLab MR](https://github.com/orpheus-agents/orpheus-gitlab-mr-review) запускает проверку, когда вы назначаете его бота ревьюером merge request. Он публикует замечания и итоговый комментарий в GitLab, затем снимает себя с ревью. Остальные ревьюеры остаются назначенными.

Коннектор опрашивает GitLab. Входящий webhook и публичный порт не нужны.

## Подготовьте доступы

Потребуются [работающий Orpheus](../../getting-started/launch.md), [профиль](../../configuration/profiles.md) для ревью и [шаблон песочницы](../../configuration/templates.md), в котором есть:

- Среда агента и инструменты для проверок из ваших правил ревью.
- Git, Python 3, `base64`, `gzip` и `sha256sum`.
- `glab` с доступом на чтение данных MR и обсуждений.
- Настроенная авторизация Git для клонирования и получения изменений приватных репозиториев по HTTPS. Коннектор использует HTTPS-адрес репозитория из GitLab.

Выдайте коннектору отдельный токен бота GitLab с доступом к API проектов, правами на публикацию обсуждений и комментариев и изменение ревьюеров. Добавьте бота в проекты, которые он должен проверять.

Передайте **песочнице** отдельные учётные данные только для чтения репозитория и API GitLab через [сервис Orpheus](../../configuration/secrets.md#services) или шаблон. [`GITLAB_TOKEN`](../../reference/gitlab-review.md#env-gitlab-token) коннектора не копируется агенту. Выбор сервиса передаёт переменные в песочницу, но не настраивает авторизацию Git. Настройте и проверьте доступ Git по HTTPS в шаблоне.

GitLab должен быть доступен по HTTPS как из коннектора, так и из песочниц AgentBox. Проверьте clone, fetch и `glab` из сети песочниц, особенно если GitLab развёрнут в закрытой сети.

Например, добавьте такой сервис в [`orpheus.toml`](../../configuration/profiles.md) на API и worker:

```toml
[services.gitlab]
id = "89eb3a50-bd04-497e-8d35-cae42ca389c0"
name = "Чтение GitLab"
description = "Чтение репозиториев, merge request и обсуждений."
delivery = "direct"
endpoint = "https://gitlab.example.com"

[services.gitlab.credentials]
key = { env = "GITLAB_TOKEN" }

[services.gitlab.environment]
GITLAB_HOST = { from = "endpoint" }
```

Укажите адрес своего GitLab в `endpoint`, а токен только для чтения передайте в `GITLAB_TOKEN` на **worker Orpheus**. Настройте шаблон, чтобы Git также использовал эти данные для доступа по HTTPS.

В [Compose-комплекте быстрого старта](../../getting-started/launch.md) добавьте эти строки в существующий блок `services.worker.environment`, сохранив остальные строки:

```yaml
GITLAB_TOKEN: ${GITLAB_READ_TOKEN:?Set a read-only GitLab token}
```

Задайте `GITLAB_READ_TOKEN` в `.env` комплекта. Примените [изменения каталога](../../configuration/secrets.md#changes) и [пересоздайте контейнер worker](../../operations/maintenance.md), чтобы он получил новое окружение.

## Запустите коннектор

В клоне репозитория документации:

```sh
cd examples/gitlab-review
cp .env.example .env
```

Заполните [настройки подключения](../../reference/gitlab-review.md#connections) в `.env`. Адреса должны быть доступны из контейнера коннектора. Укажите ключ API Orpheus, разрешённый в [`PUBLIC_API_KEYS`](../../reference/environment.md#env-public-api-keys). Для веб-интерфейса задайте адрес, который смогут открыть ревьюеры.

Отредактируйте `workflows/review.md`: замените ID проекта `123` своим ID из GitLab, выберите существующие [профиль, шаблон и сервисы](../../reference/gitlab-review.md#workflow), запишите правила ревью. Имена `review`, `gitlab-review` и `gitlab` в примере должны соответствовать вашей конфигурации Orpheus.

```sh
docker compose config --quiet
docker compose pull
docker compose up -d
docker compose logs --tail=100 review
```

Чтобы изменить другие [настройки процесса](../../reference/gitlab-review.md#process), добавьте их в `review.environment` файла `compose.yaml`. Файл `.env` Compose подставляет только переменные, на которые ссылается конфигурация Compose.

Пример закрепляет опубликованный образ и монтирует workflows только для чтения. Образ коннектора опубликован для `linux/amd64`. Пример явно выбирает эту платформу. На ARM-машине Docker потребуется эмуляция amd64.

## Проверьте ревью

1. Откройте небольшой MR в выбранном проекте и назначьте бота ревьюером. Черновики MR тоже обрабатываются.
2. Дождитесь следующего [опроса](../../reference/gitlab-review.md#env-poll-interval-seconds), по умолчанию через 30 секунд.
3. Посмотрите сессию и запуск в [веб-интерфейсе Orpheus](../../web/sessions.md).
4. Проверьте замечания и итоговый комментарий в GitLab. У завершённого ревью может быть ноль подтверждённых замечаний.

После завершения или ошибки назначьте бота снова для повторного ревью. Автоматическая проверка не одобряет и не сливает MR.

[Настроить правила ревью](workflows.md) · [Результаты и диагностика](operations.md)
