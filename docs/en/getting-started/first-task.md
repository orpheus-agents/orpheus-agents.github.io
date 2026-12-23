# Verify your first task

## Telegram {#telegram}

After your [first request](../integrations/telegram/connect.md#test), check the reply in the same chat or topic. Select the `telegram` namespace in the web interface and open the latest run. Wait for `completed`, compare the input and answer, then check elapsed time and token usage.

Attach a small text file and ask for a summary. In a group, mention the bot in the caption. Then send [`/status`](../integrations/telegram/conversation.md#commands) to check the profile and token usage. The summary arrives [as text](../integrations/telegram/files.md). To stop, skip to [your deployment method](#stop).

## Mattermost {#mattermost}

Confirm that the bot replied in the original thread. Open the web interface and find the session with namespace `mattermost/assistant`.

1. Open the latest run. Wait for `completed`.
2. Compare the incoming message and answer with the Mattermost thread.
3. Inspect token usage and execution time.
4. Mention the bot again in the same thread and ask it to expand one point. The session receives another run.
5. Attach a small text file and request a summary. Then ask for the result as a Markdown file.

A clarification sent while the agent works goes to the current run. A new task after completion starts another run.

## Stop the stack {#stop}

### Docker Compose

If you connected Telegram, wait for replies to be delivered. Run the command first from `examples/telegram` and then from `examples/quickstart` so the connector releases the core network.

```sh
docker compose down
```

The database remains in its volume. To restart, [start the core](launch.md), then start [Telegram](../integrations/telegram/connect.md#start) or [Mattermost](mattermost.md#start). Do not add `-v` when stopping if you want to preserve history.

### Kubernetes

Stopping `port-forward` only closes local access. To stop the applications and keep the database and Secret, [drain tasks and stop the services](../operations/kubernetes.md#stop).

Next, configure [profiles](../configuration/profiles.md) and [channel workflows](../integrations/mattermost/channels.md) or [Telegram routes](../integrations/telegram/workflow.md).
