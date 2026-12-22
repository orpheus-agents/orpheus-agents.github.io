# Общий workflow

Workflow объединяет маршрутизацию, выбор профиля, шаблона и инструкции. Файл состоит из YAML между `---` и текста Markdown.

<<< @/../examples/quickstart/workflow.md.example{yaml}

Замените [`RECONCILE_FROM`](../../reference/mattermost.md#workflow-reconcile-from) на фиксированное время начала обработки, например время развёртывания в UTC. Скрипт быстрого старта делает это автоматически. Не сдвигайте дату при каждом рестарте.

Без [`include_ids`](../../reference/mattermost.md#workflow-include-ids) workflow обслуживает доступные ему каналы, не занятые специализированными workflows. По умолчанию новый тред запускается упоминанием бота.

Для личных сообщений добавьте [`direct_messages: true`](../../reference/mattermost.md#workflow-direct-messages). Для закрытых каналов и групповых сообщений нужны [`private_channels: true`](../../reference/mattermost.md#workflow-private-channels) и [`group_messages: true`](../../reference/mattermost.md#workflow-group-messages) соответственно. Бот должен быть добавлен в соответствующие каналы и группы. У одного бота может быть только один workflow, отвечающий за личные сообщения.

Тело файла является полной инструкцией этого помощника. В примере включены правила чтения вложений и возврата файлов. Меняйте их вместе с назначением агента.

Упоминайте бота по полному имени. Для `orpheus_helper` сообщение `@orpheus_helper. Проверь логи` запустит задачу, а `@orpheus_helper.team` обращено к другому пользователю. Коннектор игнорирует упоминания в коде и адресах ссылок, но видит их в тексте ссылки.

## Обращение к боту по имени {#trigger-names}

Добавьте в YAML workflow [список имён](../../reference/mattermost.md#workflow-trigger-names), [регулярное выражение](../../reference/mattermost.md#workflow-trigger-name-regex) или оба поля.

```yaml
trigger_names: [Orpheus, Orphy]
trigger_name_regex: 'orpheus-[0-9]+'
```

`Orphy, check the logs` совпадает со списком, а `ORPHEUS-42: check the logs` — с выражением. Оба обращения запускают работу в треде или продолжают её, как `@orpheus`. При двух совпадениях пост принимается один раз.

Начните первую строку сообщения с имени. После него допустимы пробел, запятая, двоеточие, восклицательный или вопросительный знак, многоточие `…` либо конец строки. После одной или нескольких точек нужен пробел или конец строки. Например, `Orpheus. Проверь логи` сработает, а `orpheus.example.com` — нет. Имена могут содержать пробелы. Список имён и регулярное выражение Go по умолчанию не учитывают регистр.

## Выбор профиля по хештегу {#profile-tags}

Чтобы в одном канале можно было выбирать модель для задачи, добавьте в YAML раздел [`profile_by_tag`](../../reference/mattermost.md#workflow-profile-by-tag). Укажите имена активных [профилей](../../configuration/profiles.md) и [шаблонов](../../configuration/templates.md#manage) из каталога Orpheus.

```yaml
profile: default
sandbox_template: codex
profile_by_tag:
  fast:
    profile: codex-fast
  research:
    profile: research
    sandbox_template: opencode
```

При таких настройках запрос `@orpheus Сравни отчёты #research` выберет для треда профиль `research` и шаблон `opencode`. С тегом `#fast` бот использует профиль `codex-fast` и шаблон по умолчанию `codex`. Без знакомого тега он возьмёт `default` и `codex`.

Поставьте тег в первом сообщении, которое вызывает бота в тред. Это может быть и ответ в уже начатой дискуссии. Чтобы выбрать другой профиль или шаблон после принятия запроса, начните новый тред.

## Доступ агента к сервисам

Выберите для агента [сервисы](../../configuration/secrets.md#services) из каталога Orpheus:

```yaml
services: [helpdesk]
```

Настройте [Helpdesk](../../configuration/secrets.md#services) в Web. `services` можно сочетать с [`env_from`](../../reference/mattermost.md#workflow-env-from).

Файловые хуки используют [`files.service`](../../reference/mattermost.md#workflow-files-service), по умолчанию `mattermost`. Агент может работать с вложениями через файлы в песочнице. Добавьте код сервиса в `services`, только если агенту нужен доступ к API Mattermost.

[Workflows по каналам](channels.md) · [Применение изменений](reload.md) · [Все параметры](../../reference/mattermost.md)
