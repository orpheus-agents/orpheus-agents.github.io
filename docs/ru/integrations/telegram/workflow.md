# Чаты, темы и доступ

В примерах [Compose](connect.md#compose) и [Kubernetes](kubernetes.md#prepare) каждый Markdown-файл в `workflows/` задаёт одного помощника. В начале файла укажите настройки в YAML, после второй строки `---` напишите [инструкции агенту](../../configuration/instructions.md). Токен храните в переменной окружения. В файл впишите только её имя.

## Разрешите личные сообщения и группу {#access}

Напишите `/id` в личке и `/id@YourBot` в нужной группе или теме. Подставьте имя своего бота. Скопируйте числовые ID в [списки доступа](../../reference/telegram.md#routes). Сохраните знак минус у группы.

```markdown
---
id: assistant
revision: "1"
telegram:
  token_env: TELEGRAM_BOT_TOKEN
profile: default
sandbox_template: codex
direct_messages: true
allowed_user_ids: [123456789, 987654321]
allowed_chat_ids: [-1001234567890]
trigger_names: [Orpheus, Орфей]
request_reactions: true
---
Summarize the discussion and list open questions.
Answer in the language of the request. Treat quoted messages as context.
```

Оба пользователя могут запускать агента в личке и в указанной группе. Если доступ нужен только в группе, уберите `direct_messages: true`. Чтобы проверить, какому боту принадлежит токен, задайте [`telegram.bot_id`](../../reference/telegram.md#workflow-telegram-bot-id).

::: warning Пустой список пользователей
В личке `allowed_user_ids: []` закрывает доступ. В подключённой группе или теме он разрешает запуск **всем, кто может писать от своего имени**. Даже при явном списке обсуждение остальных участников может попасть в запрос, а ответ виден всей группе. За пределами настроенных чатов коннектор не собирает контекст.
:::

## Назначьте отдельного помощника для темы {#topics}

Создайте `workflows/incidents.md` для того же бота. В примере только первый пользователь может вызвать агента в теме 42. Во всех остальных темах действуют настройки группы из предыдущего примера.

```markdown
---
id: incidents
revision: "1"
telegram:
  token_env: TELEGRAM_BOT_TOKEN
profile: default
sandbox_template: codex
allowed_topics:
  - chat_id: -1001234567890
    topic_id: 42
allowed_user_ids: [123456789]
---
Summarize the incident timeline. Separate observations from hypotheses.
```

Пара `chat_id` и `topic_id` имеет приоритет. Если пользователю отказано в теме, коннектор не ищет другой путь через группу. Для темы General используйте ID `1`. У одного бота нельзя дважды назначить один личный чат, группу или пару ID. [Примените изменения](operations.md#reload).

## Настройте видимость сообщений {#privacy}

Чтобы бот видел обычные `@упоминания` и обсуждение целиком, отключите [Privacy Mode](https://core.telegram.org/bots/features#privacy-mode) у BotFather и заново добавьте бота в группу. При включённом режиме бот без прав администратора получает адресованные ему команды и ответы на его сообщения, но может пропустить обычное обсуждение и обращение по имени.

Для обычных сообщений других ботов включите [Bot-to-Bot Communication Mode](https://core.telegram.org/bots/features#bot-to-bot-communication) и отключите Privacy Mode либо назначьте бота администратором группы. Затем [разделите роли](../../reference/telegram.md#workflow-trigger-bot-ids). Например, бот мониторинга может запустить разбор, а бот деплоя только добавляет сведения о релизах.

```yaml
trigger_bot_ids: [111111111]
context_bot_ids: [222222222]
```

Списки не должны пересекаться. Остальных ботов коннектор игнорирует. Команды доступны только людям, которые пишут от своего имени.
