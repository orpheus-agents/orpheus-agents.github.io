# Conversations and commands

Each private chat, group and topic has its own current conversation. Group participants share it. In private, send the task directly. In a group, reply to any bot message, including a progress comment. Before using an `@mention`, [check Privacy Mode](workflow.md#privacy). A non-admin bot in this mode may miss the message.

## Discuss a task with colleagues {#discussion}

1. Discuss what changed after a release in a topic.
2. Send “@YourBot, build a timeline”. The agent receives the request and as much of the visible discussion as fits the [context budget](../../reference/telegram.md#workflow-initial-context-token-budget).
3. Keep discussing details. The next time you address the bot it includes the intervening messages. You can start a new message without replying to a previous one. If the agent is still working, it may receive the follow-up in the same run.

If a reply to the bot starts with a colleague’s mention, it stays in the discussion unless you explicitly mention the bot too. With [names configured](../../reference/telegram.md#workflow-trigger-names), you can start the first line with “Orpheus, …”. Mentions in quotes and code do not invoke the agent.

Edits count until the request is first sent to Orpheus. After that, send a separate follow-up. For forwarded messages, permissions apply to the person forwarding the message.

The bot shows a typing indicator while the agent works. [Comments](../../reference/telegram.md#workflow-send-commentary-messages) arrive as separate silent messages. In groups the final answer replies to the original request. In private it arrives as a separate message. You can enable an [👀 reaction](../../reference/telegram.md#workflow-request-reactions) on the message that started a run.

With [voice messages](files.md#voice) enabled, later messages in the same dialog wait for transcription. Commands `/stop` and `/new` take effect immediately.

## Read the request in Orpheus {#input}

On the [Conversation tab](../../web/sessions.md#conversation), each message at the start of a run has YAML front matter and a Markdown body. Here is a request from a private chat.

```markdown
---
role: request
id: 42
author: Alice
sender_id: 17
---
Check **the report**.
```

`request` marks the current task. Discussion (`discussion`), past requests (`previous_request`) and answers (`previous_agent_answer`) provide context. The `file` field points to the [attachment result](files.md#limits).

When the connector delivers several messages as a follow-up to an active run, the agent receives one document. The numbered sections follow the order of the `messages` list in the front matter. If a [follow-up with a file](files.md#follow-up) waits for the next run, each message arrives separately.

## Manage the conversation {#commands}

| Command | Effect |
| --- | --- |
| `/id` | Shows numeric IDs for access rules, even before routing the chat |
| `/help` | Lists commands |
| `/status` | Shows profile, run state and token usage |
| `/stop` | Clears queued work, requests cancellation and keeps context |
| `/new` | Stops work, clears local context and resets profile selection |

In a group, `/stop` and `/new` affect everyone in the current conversation. If there are multiple bots, address yours explicitly, for example `/new@YourBot`.

## Select a profile by tag {#tags}

Add [`profile_by_tag`](../../reference/telegram.md#workflow-profile-by-tag) to your YAML, [apply the settings](operations.md#reload) and send `/new`. Then send “#deep Compare the options”. Include a bot mention in a group.

```yaml
profile_by_tag:
  fast:
    profile: quick
  deep:
    profile: thorough
    sandbox_template: large
```

Create these [profiles](../../configuration/profiles.md) and the [template](../../configuration/templates.md) first. Only the first request selects a profile and template. With `#fast` the workflow template still applies. Start a new conversation to change the selection.
