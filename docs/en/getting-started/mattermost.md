---
prev: false
---

# Configure the agent and start the bot

After starting [Docker Compose](launch.md) or [Kubernetes](kubernetes.md), open `http://localhost:8085`. Use `localhost`. The browser rejects changes through `127.0.0.1` because it differs from the [configured public origin](../reference/environment.md#env-orpheus-public-url).

## Configure the agent {#agent}

In **Settings → LLM accounts**, create a Codex account in **API key** mode and enter the provider key. Then open **Settings → Profiles** and create an active profile named `default`, select that account and set the model to `gpt-6-sol` or another model available to your account. [Profile settings](../configuration/profiles.md).

In **Settings → Templates**, choose **Add template** and register the `codex` template you built in your AgentBox project. Leave the tag empty and keep the template active. Registration checks its `default` tag. See [template registration](../configuration/templates.md#register).

For **Telegram**, [configure the bot service](../integrations/telegram/connect.md#bot) and choose [Compose](../integrations/telegram/connect.md#compose) or [Kubernetes](../integrations/telegram/kubernetes.md). The rest of this page applies only to Mattermost.

## Connect Mattermost {#mattermost}

Before starting the connector, open [Settings → Services](../configuration/secrets.md#services). Add a service with code `mattermost`, name and description. Choose **Direct** delivery. Use the same HTTPS address as in the workflow. Map `MATTERMOST_URL` to the endpoint. Under **Credentials**, enter the ENV name `MATTERMOST_BOT_TOKEN` and paste the same bot token as in `.env`. [File hooks](../integrations/mattermost/connect.md) use the saved service.

## Check the workflow {#workflow}

Add the bot to your Mattermost team and test channel. Check the [workflow file](requirements.md#download) for your deployment method.

- [`profile: default`](../reference/mattermost.md#workflow-profile) selects the [database profile](../configuration/profiles.md).
- [`sandbox_template: codex`](../reference/mattermost.md#workflow-sandbox-template) selects the AgentBox template.
- [`mattermost.base_url`](../reference/mattermost.md#workflow-mattermost-base-url) contains the reachable Mattermost HTTPS address.
- [`reconcile_from`](../reference/mattermost.md#workflow-reconcile-from) fixes the start of message processing. `init.py` uses the configuration creation time in UTC. Earlier messages do not start tasks.

## Start the connector {#start}

Use the commands for your deployment method.

### Docker Compose

```sh
docker compose run --rm --no-deps mattermost validate
docker compose up -d mattermost
curl -fsS http://localhost:8081/readyz
```

### Kubernetes

Keep port forwarding active. In a second terminal, open `examples/quickstart/kubernetes`. A successful rollout means the connector passed its [readiness check](../operations/monitoring.md).

```sh
kubectl -n orpheus apply -k bot
kubectl -n orpheus rollout status deployment/orpheus-mattermost --timeout=180s
```

## Send a message

Post a new message mentioning the bot in the test channel:

```text
@orpheus Prepare a short checklist for reviewing a sales report.
```

Use your bot's actual username. The connector discovers it from the token. If no answer arrives, see [troubleshooting](../operations/troubleshooting.md).

Next: [verify the result](first-task.md).
