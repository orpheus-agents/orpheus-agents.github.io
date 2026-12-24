# Connect a bot

The bot answers in private chats, groups and individual topics. The connector polls Telegram for messages. It needs no public endpoint.

## Prepare the bot and agent {#bot}

1. Send `/newbot` to [@BotFather](https://t.me/BotFather). Save the token. Make sure the bot has no active webhook and no other application polls it.
2. Check the [profile](../../configuration/profiles.md) and [template](../../configuration/templates.md) in your running installation of Orpheus 0.24.0 or later. The example uses the `default` profile and the `codex` template with Linux and Python 3. The sandbox needs access to `https://api.telegram.org`.
3. Open [Settings → Services](../../configuration/secrets.md#services). Create a direct service with code `telegram`, a name and a description. Configure the fields below. Every run requires this service. The sandbox verifies the bot before downloading attachments, including those from earlier messages. With no files to prepare, the hook skips all Telegram requests.

| Service field | Variable in the sandbox | Value |
| --- | --- | --- |
| Environment → Endpoint | `TELEGRAM_BOT_API_URL` | `https://api.telegram.org` |
| Credentials | `TELEGRAM_BOT_TOKEN` | Token from BotFather |
| Environment → Text or Credentials | `TELEGRAM_PROXY_URL` | Optional sandbox proxy with an `http://`, `https://`, `socks5://` or `socks5h://` URL |

Set the sandbox proxy separately from the [connector proxy](../../reference/telegram.md#env-telegram-proxy-url). If the URL contains a password, store the entire URL in Credentials.

Python 3 is sufficient for direct connections and `http://` proxies. For other proxies, install curl through the sandbox OS package manager. The hook looks for curl in `/bin` and `/usr/bin`.

- For `https://`, check that `env PATH=/bin:/usr/bin curl --version` lists `HTTPS-proxy`. The sandbox must trust both the proxy and Bot API certificates.
- With `socks5://`, the sandbox resolves the Telegram hostname. Choose `socks5h://` to resolve it on the proxy.

Create a separate service per bot. Set its code in [`files.service`](../../reference/telegram.md#workflow-files-service). Within this Telegram workflow, [only the file hook](../../configuration/secrets.md#hook-secrets) receives the token by default. Other integrations can select the same service independently. Restrict who can grant agents access to it, including through [Space schedules](../../space/schedules.md#environment).

To let the agent send messages as the bot to other chats, add the same code to [`services`](../../reference/telegram.md#workflow-services) in a trusted workflow. For example, use `services: [telegram]` if the agent needs no other services. The agent gets all the bot's permissions. The [chat allowlist](../../reference/telegram.md#workflow-allowed-chat-ids) only restricts incoming requests. Calling `getUpdates` or setting a webhook from the sandbox can interrupt connector polling.

Follow the [Kubernetes guide](kubernetes.md) or the Docker Compose steps below. After startup, [allow access by ID](#test).

## Configure Docker Compose {#compose}

Open the [example](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram) in a local copy of the documentation repository. If you already have a copy, open `examples/telegram` and skip the first command block. Run the remaining commands there.

```sh
git clone https://github.com/orpheus-agents/orpheus-agents.github.io.git
cd orpheus-agents.github.io/examples/telegram
```

```sh
(umask 077 && cp -n .env.example .env)
mkdir -p workflows
cp -n assistant.md.example workflows/assistant.md
chmod a+rx workflows
chmod a+r workflows/assistant.md
openssl rand -hex 24
```

Fill in `.env`. Use the password from the last command for the separate PostgreSQL database that Compose starts. Back it up with your settings. Keep tokens in the private `.env` file and your secret store.

| Variable | Value |
| --- | --- |
| `POSTGRES_PASSWORD` | Generated hexadecimal password |
| [`ORPHEUS_BASE_URL`](../../reference/telegram.md#env-orpheus-base-url) | Orpheus API URL reachable from the container. Use HTTPS outside trusted networks |
| [`ORPHEUS_API_KEY`](../../reference/telegram.md#env-orpheus-api-key) | A key from the [API key list](../../reference/environment.md#env-public-api-keys) |
| [`TELEGRAM_BOT_TOKEN`](../../reference/telegram.md#env-telegram-bot-token) | Same token as in the `telegram` service |
| [`TELEGRAM_LANGUAGE`](../../reference/telegram.md#env-telegram-language) | `en` for English or `ru` for Russian connector messages |

If the [Compose quick start](../../getting-started/launch.md) is running on this host, copy the key from `examples/quickstart/.env`. Set `ORPHEUS_BASE_URL=http://api:8000` and add `COMPOSE_FILE=compose.yaml:compose.quickstart.yaml` to `examples/telegram/.env`. The second file joins the connector to the quick-start network. On Windows separate the file names with a semicolon.

## Start the connector in Compose {#start}

```sh
docker compose config --quiet
docker compose up -d --wait telegram-db
docker compose run --rm --no-deps telegram migrate up
docker compose run --rm --no-deps telegram validate
docker compose up -d --wait telegram
curl -fsS http://localhost:8082/readyz
```

`validate` checks configuration, routes, the token and webhook status through the Telegram API.

For a CI check without secrets, pull the image from the Compose example in advance. This command checks the files in [`WORKFLOWS_DIR`](../../reference/telegram.md#env-workflows-dir) and verifies that workflow IDs are unique without network access.

```sh
docker run --rm --pull=never --network none \
  -v "$PWD/workflows:/workflows:ro" -e WORKFLOWS_DIR=/workflows \
  retailcrm/orpheus-telegram:0.6.0 validate-workflows
```

## Allow the first request {#test}

1. Send `/id` in a private chat. It is the only command available without agent access.
2. In `workflows/assistant.md` replace `allowed_user_ids: []` with `allowed_user_ids: [123456789]` using your numeric ID. [Apply the workflow](operations.md#reload).
3. Send “Reply with the single word ready”. Check the reply in Telegram and the run under the `telegram` namespace in the [web interface](../../web/overview.md).

[Verify the result](../../getting-started/first-task.md#telegram), then [connect a group or topic](workflow.md) and check who can invoke the agent.
