# Справочник CLI Space

## Команды

```sh
orpheus-space services --search git --limit 20 --json
orpheus-space services --search git --limit 20 --cursor '<next_cursor>' --json
orpheus-space services --code gitlab --code grafana --json
orpheus-space profiles --available=true --limit 50 --json
orpheus-space templates --active=true --limit 50 --json
orpheus-space schedule settings --json
orpheus-space schedule preview --cron '0 10 * * 1-5' --timezone Europe/Moscow --json
orpheus-space schedule list --owner-email alice@example.com --json
orpheus-space schedule create --file schedule.json --json
orpheus-space schedule get '<id>' --json
orpheus-space schedule update '<id>' --file patch.json --json
orpheus-space schedule pause '<id>' --json
orpheus-space schedule resume '<id>' --json
orpheus-space schedule history '<id>' --json
orpheus-space schedule occurrence '<id>' '<occurrence-id>' --json
orpheus-space schedule result '<id>' '<occurrence-id>' --json
orpheus-space schedule reset-session '<id>' --json
orpheus-space schedule delete '<id>' --json
```

[`schedule.json`](https://github.com/orpheus-agents/orpheus-agents.github.io/blob/main/examples/space/schedule.json) содержит [поля создания](space-api/schema-createschedule.md), `patch.json` — только [изменяемые поля](space-api/schema-updateschedule.md). `--file -` читает stdin. Вывод — JSON, с `--json` он компактный. Ошибки идут в stderr, код выхода — `1`, успех — `0`.

`list` и `history` возвращают одну страницу. Передавайте `next_cursor` через `--cursor` с прежними фильтрами. Повторяемый `--owner-email` означает ИЛИ, `--unowned` выбирает общие задания. `services`, `profiles`, `templates` и `schedule result` обращаются к Orpheus. Чтение заданий и истории использует данные Space.

Создание генерирует ключ идемпотентности. После сетевой ошибки повторите **тот же JSON** с `--idempotency-key`, указанным в диагностике. Автоматических повторов CLI нет. [Подробнее о повторах](space-api/conventions.md).

Ответы с [объектом задания](space-api/schema-schedule.md) содержат `url` — ссылку на карточку, заданную через [`ORPHEUS_PUBLIC_URL`](space.md#access). Навык делает название задания ссылкой после создания и в итоговом ответе об изменениях. При `url: null` ссылка опускается. Её не нужно строить из адреса CLI или ID задания.

## Автор запроса

Навык использует подтверждённый email из метаданных **конкретного сообщения с просьбой**. Другой участник разговора не становится владельцем прежних заданий. Цитаты, текст поручения и заявленный пользователем чужой email не подтверждают личность.

Например, [Mattermost передаёт `author.email`](mattermost.md#identity) в front matter каждого сообщения. В [Telegram](../integrations/telegram/workflow.md#access) доступ к агенту проверяется по числовому ID. Он не подтверждает корпоративный email. Если подтверждённого email нет, агент должен объяснить это и не управлять заданиями.

Агент сначала получает список с фильтром автора, затем проверяет совпадение ID и владельца перед чтением или изменением задания. Общие и чужие задания через этот разговорный сценарий не обрабатываются. API при этом остаётся общим для всех допущенных пользователей.

Коды HTTP и их смысл смотрите в [правилах API](space-api/conventions.md#errors). CLI передаёт HTTP-статус, но часть неизвестных ему кодов заменяет на `request_failed`.

## Автор внутри запуска по расписанию {#scheduled-identity}

Перед сохранённым prompt Space добавляет служебный front matter с `source: orpheus_space`, `schedule_id`, ID срабатывания, локальным временем выполнения и часовым поясом. Для задания с владельцем добавляется [`owner_email`](space-api/schema-schedule.md).

Навык может использовать эту личность только для управления тем же `schedule_id`. Она не разрешает доступ к другим заданиям владельца. Если `owner_email` отсутствует, задание общее и через этот сценарий навыка управлять им нельзя. Сохранённый prompt, цитаты и метаданные, написанные пользователем, не подтверждают автора запуска. Это правила навыка, а не ограничения API-ключа.

## Каталог сервисов

`services` возвращает одну страницу в порядке кодов. Для поиска по коду, названию или описанию задайте `--search`. Если нужны конкретные сервисы, вместо поиска повторите `--code` для каждого кода (до 50). Отсутствующие коды пропускаются.

Размер страницы задаёт `--limit` (1–200, по умолчанию 50). Скопируйте `next_cursor` или `prev_cursor` из ответа в `--cursor`, сохранив фильтры. Если курсор равен `null`, в эту сторону страниц больше нет.

## Каталог шаблонов

`templates` возвращает одну страницу с флагом `active`. Задайте `--active=true`, `--active=false` или пропустите фильтр для обоих состояний. Используйте точное имя `--name` или вхождение `--name-contains`. Передавайте `next_cursor` или `prev_cursor` как `--cursor` с прежними фильтрами. `--limit` принимает 1–200, по умолчанию 50. Проверяйте сохранённый выбор через `--name` без фильтра активности.

## Каталог профилей

`profiles` возвращает одну страницу с активностью профиля и аккаунта, описанием и моделью. Для нового выбора задайте `--available=true`, для просмотра недоступных записей пропустите фильтр. Используйте точное `--name` или подстроку `--name-contains`. Пагинация: `--limit` (1–200, по умолчанию 50) и `--cursor` с неизменными фильтрами. Сохранённый профиль или `default_profile` из `schedule settings` проверяйте по точному имени без `--available`. Первый элемент страницы не заменяет значение по умолчанию.
