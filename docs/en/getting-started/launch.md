# Start Orpheus and the web interface

Download the example stack and create local configuration:

```sh
git clone https://github.com/orpheus-agents/orpheus-agents.github.io.git
cd orpheus-agents.github.io/examples/quickstart
python3 init.py
```

The script creates `.env`, [`orpheus.toml`](../configuration/profiles.md) and [`workflows/assistant.md`](../integrations/mattermost/workflow.md). It generates a database password, Orpheus API key and encryption key. Running it again does not overwrite files.

## Fill in the settings

1. Set [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key) and [`MATTERMOST_BOT_TOKEN`](../integrations/mattermost/connect.md) in `.env`.
2. Find [`mattermost.base_url`](../reference/mattermost.md#workflow-mattermost-base-url) in [`workflows/assistant.md`](../integrations/mattermost/workflow.md) and replace `https://chat.example.com` with your Mattermost server's HTTPS address. The connector uses this address to exchange messages.

The account, profile, template and service lists start empty.

```sh
docker compose config --quiet
docker compose pull
docker compose up -d db migrate api worker web
curl -fsS http://localhost:9100/ready
```

Open `http://localhost:8085`.

In **Settings → LLM accounts**, create a Codex account in **API key** mode and enter the provider key. Then open **Settings → Profiles** and create an active profile named `default`, select that account and set the model to `gpt-6-sol` or another model available to your account. [Profile settings](../configuration/profiles.md).

In **Settings → Templates**, choose **Add template** and register the `codex` template you built in your AgentBox project. Leave the tag empty and keep the template active. Registration checks its `default` tag. See [template registration](../configuration/templates.md#register).

Before starting the connector, open [Settings → Services](../configuration/secrets.md#services). Add a direct service with code `mattermost`, name and description. Use the same HTTPS address as in the workflow. Map `MATTERMOST_URL` to the endpoint. Under **Credentials**, add field `bot` with ENV name `MATTERMOST_BOT_TOKEN` and paste the same bot token as in `.env`. The connector uses the value in `.env`. [File hooks](../integrations/mattermost/connect.md) use the saved service.

Use `localhost` in the browser: the configured [public origin](../reference/environment.md#env-orpheus-public-url) is `http://localhost:8085`. Opening `127.0.0.1:8085` allows reads but rejects browser writes.

The session list stays empty until the first task. An empty template catalog prevents new sessions.

Check the service status:

```sh
docker compose ps -a
```

The `-a` flag includes stopped containers so you can check the result of `migrate`. Compare the statuses with the table:

| Service | Expected result |
| --- | --- |
| `db`, `api` | Healthy |
| `migrate` | Exited with code 0 |
| `worker`, `web` | Running |

The API listens on port 8000. The web interface allows local access, including template management. All published ports bind to `127.0.0.1`. For a remote server, use an SSH tunnel or configure [HTTPS and SSO](../operations/network.md).

Configuration: [compose.yaml](https://github.com/orpheus-agents/orpheus-agents.github.io/blob/main/examples/quickstart/compose.yaml).

Next: [start the connector](mattermost.md).
