# Updates and troubleshooting

Run a single connector instance per bot. One process can handle multiple bots. Give each process a dedicated [PostgreSQL database](../../reference/telegram.md#env-database-url). It contains messages, including group discussions. Restrict access and [protect backups](../../operations/backup.md).

Connect to PostgreSQL directly or use session pooling. Allow one extra connection for the lock. Every startup includes a nine-second pause after acquiring the lock. A replacement first waits for the previous process to release the lock. The [readiness probe](#probes) returns 503 during this time. After a restart the connector resumes pending command replies, including [`/id`](connect.md#test).

If Telegram accepts a reply but the receipt is lost, the bot may send the reply again. The command takes effect once. Each bot queues up to 128 replies per destination across 128 destinations (chat and topic). When the queue is full, the bot applies the command, drops the reply and logs `Telegram command reply queue full`.

## Apply changes {#reload}

In Kubernetes follow the steps for [workflows](kubernetes.md#start), [Secret replacement](kubernetes.md#secret) and [upgrades](kubernetes.md#upgrade). In Compose rotate the token in both `.env` and the [bot service](connect.md#bot).

In the [Compose example](connect.md#compose), edit `workflows/assistant.md` or `.env`. From `examples/telegram` validate the settings and recreate the container. If validation fails, fix the error before restarting.

```sh
docker compose run --rm --no-deps telegram validate
docker compose up -d --force-recreate --no-deps --wait telegram
```

Reassigning a route to another workflow resets the conversation and requests cancellation. Removing a bot from configuration affects all its conversations. After editing a profile in Orpheus, use [`/new`](conversation.md#commands) to start with a fresh environment.

## Update the Compose image {#image}

Before changing the image, take a backup. Stop the old instance, update the tag in `compose.yaml` and [repeat migration, validation and startup](connect.md#start). In Kubernetes use `Recreate` and allow at least 10 seconds for termination.

## Diagnose a problem {#diagnostics}

In Kubernetes [inspect the pod logs and forward the service port](kubernetes.md#start). In Compose run these commands from `examples/telegram`.

```sh
docker compose logs --since=10m telegram
curl -fsS http://localhost:8082/readyz
curl -fsS http://localhost:8082/metrics | grep '^orpheus_telegram_'
```

| Symptom | What to check |
| --- | --- |
| Startup fails | Check the token, [bot ID](../../reference/telegram.md#workflow-telegram-bot-id), PostgreSQL and Telegram connectivity, active webhooks and duplicate routes. For `409` check for another consumer of this bot’s updates |
| Only `/id` works | Compare user, group and topic IDs with the [routes](workflow.md#access). Check that changes took effect |
| Bot stays silent in a group | If the sender mentioned the bot, addressed it [by name](../../reference/telegram.md#workflow-trigger-names) or replied to its message, look for `Telegram routing decision` at `info` level by `chat_id` and `message_id`. With `reason=user_not_allowed`, the bot received the request but the sender lacked permission to start the agent. Compare `user_id` with the [allowed users](../../reference/telegram.md#workflow-allowed-user-ids) for the logged workflow. For other skipped messages, [enable `debug`](#probes) |
| Discussion missing | Check [Privacy Mode](workflow.md#privacy) and the [context budget](../../reference/telegram.md#workflow-initial-context-token-budget) |
| Attachment preparation fails | Check the [bot service](connect.md#bot). Select the failed run and expand the `before_run` result on the [Conversation tab](../../web/sessions.md#conversation). For `getMe (curl exit 7)`, check proxy connectivity from the sandbox. For a TLS handshake failure (`curl exit 35`) or certificate verification error (`curl exit 60`), check the hostnames and certificate chains of the proxy and Bot API. For `getMe (HTTP 401)`, check the service token |
| Group upgraded to a supergroup | Look for `old_chat_id` and `new_chat_id` in the warning. Explicitly route the new ID. The connector clears the queue, requests cancellation and resets the old conversation. Access and history do not transfer |
| Duplicate agent answer | If a Telegram receipt is lost, the connector retries delivery a limited number of times. Match `run_id` to the Orpheus run before repeating the task |

New sessions use the `telegram/<id>` namespace. To find them on the [sessions page](../../web/sessions.md), enter the full value in the Namespace field, for example `telegram/assistant` for the [workflow with `id: assistant`](workflow.md#access). Check the displayed namespace for an exact match. The filter matches substrings, so it also returns `telegram/assistant-prod`. Continued sessions keep their original namespace. This search misses sessions stored under `telegram`.

## Check service health {#probes}

Keep the [service port](../../reference/telegram.md#env-listen-addr) private. `/healthz` checks the process. `/readyz` returns 200 after recovery and 503 during startup or shutdown. Both probes are local.

Watch the last successful poll time `orpheus_telegram_last_poll_timestamp_seconds`, the oldest request age `orpheus_telegram_oldest_input_age_seconds` and increases in `orpheus_telegram_delivery_errors_total`. To diagnose a skipped message, temporarily set [`LOG_LEVEL=debug`](../../reference/telegram.md#env-log-level).

For [voice messages](files.md#voice), monitor `orpheus_telegram_voice_pending` and `orpheus_telegram_voice_processing_seconds` by result. The counter `orpheus_telegram_transcription_requests_total` includes retries. The counter `orpheus_telegram_voice_audio_seconds_total` counts declared duration on the first attempt only.
