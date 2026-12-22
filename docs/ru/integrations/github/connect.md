# Подключение ревью GitHub PR

В открытом pull request выберите бота в **Reviewers**. [Коннектор](https://github.com/orpheus-agents/orpheus-github-pr-review) найдёт личный запрос через GitHub Search, проверит назначение и создаст сессию Orpheus на один запуск. Результат появится в PR. Входящий webhook не нужен.

## Разделите доступы

- **Коннектор** публикует ревью. Дайте отдельному пользователю GitHub право **Write** в нужных репозиториях, а его [токену](../../reference/github-review.md#connections) — **Pull requests: Read and write**.
- **Агент** читает код и обсуждения. Создайте [сервис](../../configuration/secrets.md#services) `github` с прямой передачей отдельного токена в `GH_TOKEN`. Выдайте ему **Contents: Read-only** и **Pull requests: Read-only**. Токен коннектора оставьте вне песочницы.

В [Orpheus](../../getting-started/requirements.md#choose) создайте [профиль](../../configuration/profiles.md) `review` и [шаблон](../../configuration/templates.md) `github-review`. Для проверки diff нужны Git, `gh`, Python 3, `base64`, `gzip` и `sha256sum`. Оставьте рабочий каталог пустым для клонирования репозитория. Настройте Git для доступа по HTTPS с учётными данными `gh`. Проверьте чтение PR и репозитория из песочницы.

## Настройте один репозиторий

1. Сохраните [compose.yaml](https://github.com/orpheus-agents/orpheus-github-pr-review/blob/v0.5.0/examples/compose.yaml) в отдельном каталоге. Рядом создайте `.env` с [настройками подключения](../../reference/github-review.md#connections). Для локального API [подключитесь к сети быстрого старта](../../operations/network.md#review). Ограничьте опрос своим репозиторием, например `GITHUB_REPOSITORIES=team/api`.
2. Создайте рядом файл `workflows/review.md` с [параметрами workflow](../../reference/github-review.md#workflow) и правилами проверки. Подставьте имена из своего каталога Orpheus.

```markdown
---
id: api-review
profile: review
sandbox_template: github-review
services: [github]
language: ru
---

Проверь совместимость ответов API с существующими клиентами.
Для каждой ошибки приведи запрос, на котором она проявится.
```

Запустите [один экземпляр коннектора](../../operations/scaling.md). На ARM включите эмуляцию amd64 и добавьте `platform: linux/amd64` в `services.review` файла `compose.yaml` на одном уровне с `image`. Из каталога с Compose выполните команды ниже. Повторите их после изменения workflow или окружения.

```sh
docker compose config --quiet
docker compose up -d --force-recreate review
docker compose logs --tail=100 review
```

Чтобы разделить правила между проектами, добавьте [workflow со списком репозиториев](https://github.com/orpheus-agents/orpheus-github-pr-review/blob/v0.5.0/examples/workflows/projects.md) и расширьте область опроса. Для PR из форка указывайте репозиторий, в который предлагают изменения. Общий workflow из примера выше обслужит остальные репозитории в области опроса.

## Проверьте результат {#results}

Запросите ревью у пользователя лично. Назначение команды не подходит. Если [сессия](../../web/sessions.md) с namespace `github/pr-review` не появилась, проверьте доступы и область опроса. Новое назначение может попасть в поиск с задержкой.

Коннектор публикует замечания у строк diff. Если строку нельзя прокомментировать, замечание попадёт в итоговый текст с путём и номером строки. После публикации GitHub снимает запрос ревью. Чтобы проверить тот же коммит или исправления, запросите ревью ещё раз.

При повторной проверке бот учитывает свои обсуждения. Он может закрыть исправленное замечание или вернуться к нерешённой проблеме в существующем обсуждении. Если прежняя строка устарела, бот оставит новое замечание со ссылкой на старое.

Если diff изменился во время проверки, коннектор отменяет устаревший запуск. Запросите ревью заново. После перезапуска коннектор сверяет активные сессии с GitHub, даже если запрос исчез из поиска.

[Настройки коннектора и workflow](../../reference/github-review.md) · [Ревью в GitLab](../gitlab/connect.md)
