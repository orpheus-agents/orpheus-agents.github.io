# Chats, topics and access

In both the [Compose](connect.md#compose) and [Kubernetes](kubernetes.md#prepare) examples, each Markdown file in `workflows/` defines one assistant. Put YAML settings at the top and [agent instructions](../../configuration/instructions.md) after the second `---` line. Keep the token in an environment variable. Only its name goes in the file.

## Allow private chats and a group {#access}

Send `/id` in private and `/id@YourBot` in the target group or topic. Substitute the bot’s username. Copy the numeric IDs into the [access lists](../../reference/telegram.md#routes). Keep the minus sign on group IDs.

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

Both users can invoke the agent in private and in the listed group. For group access only, remove `direct_messages: true`. To verify the token belongs to the intended bot, set [`telegram.bot_id`](../../reference/telegram.md#workflow-telegram-bot-id).

::: warning Empty user list
In private chats `allowed_user_ids: []` denies access. In a routed group or topic it allows **anyone who can post as themselves** to invoke the agent. Even with an explicit list, other participants’ messages may enter the request and everyone in the group can see the reply. The connector collects no context outside configured routes.
:::

## Assign a topic to another assistant {#topics}

Create `workflows/incidents.md` for the same bot. Only the first user can invoke the agent in topic 42. The group settings above apply in the other topics.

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

The `chat_id` and `topic_id` pair takes priority. A denial in the topic cannot fall back to group access. Use ID `1` for General. A bot cannot have duplicate routes for a private user, group or topic pair. [Apply the changes](operations.md#reload).

## Control which messages the bot sees {#privacy}

To receive ordinary `@mentions` and the full discussion, disable [Privacy Mode](https://core.telegram.org/bots/features#privacy-mode) in BotFather and add the bot to the group again. With privacy enabled a non-admin bot receives addressed commands and replies to its own messages, but may miss ordinary discussion and calls by name.

To receive ordinary messages from other bots, enable [Bot-to-Bot Communication Mode](https://core.telegram.org/bots/features#bot-to-bot-communication) and either disable Privacy Mode or make the bot a group administrator. Then [assign roles](../../reference/telegram.md#workflow-trigger-bot-ids). For example, a monitoring bot can trigger an investigation while a deployment bot only supplies release context.

```yaml
trigger_bot_ids: [111111111]
context_bot_ids: [222222222]
```

Keep the lists disjoint. The connector ignores other bots. Only humans posting as themselves can issue commands.
