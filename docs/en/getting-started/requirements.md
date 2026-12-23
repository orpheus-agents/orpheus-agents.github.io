---
next: false
---

# Prepare your environment

Choose Telegram or Mattermost. You will start a bot and verify its work in the Orpheus web interface. If the core is running, go straight to [Telegram setup](../integrations/telegram/connect.md) or [Mattermost setup](../integrations/mattermost/connect.md).

## Choose a deployment method {#choose}

Install Git and Python 3 for either option. Run the commands on the computer you use to manage the installation.

| Method | Requirements |
| --- | --- |
| [Docker Compose](launch.md) | A running [Docker installation with Compose](https://docs.docker.com/engine/install/) 2.24 or later. The stack includes PostgreSQL |
| [Kubernetes](kubernetes.md) | An isolated test cluster, [kubectl with Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/) and a dedicated PostgreSQL 16 database with `pg_trgm` |

Compose is the simplest option for a local trial. If your team has a cluster, the Kubernetes path lets you check connectivity to your database and external services without setting up a domain.

## Prepare the services

1. Create an AgentBox project and obtain an [API key](https://docs.agentbox.ru/en/quickstart/api-key/). [Build a template in this project](https://docs.agentbox.ru/en/templates/) with Codex CLI and Python 3.9 or newer. The examples use the alias `codex` with a `default` tag. A public template owned by another project cannot be registered in Orpheus.
2. Prepare a model provider API key. The example uses `gpt-6-sol`.

**Telegram.** Create a bot with [@BotFather](https://t.me/BotFather) and save its token. For [Kubernetes](../integrations/telegram/kubernetes.md#prepare), prepare a second PostgreSQL database on the same server or another one. Compose includes the connector database.

**Mattermost.** Prepare a Mattermost server with an HTTPS address. The connector needs access to this server to exchange messages. AgentBox sandboxes need access to download attachments and upload files created by the agent. If you need to deploy Mattermost, follow the [instructions below](#if-mattermost-is-not-installed). Create a bot using the [connection guide](../integrations/mattermost/connect.md) and save its token.

## Download the example {#download}

```sh
git clone https://github.com/orpheus-agents/orpheus-agents.github.io.git
cd orpheus-agents.github.io/examples/quickstart
```

Choose one option. Run subsequent commands from its working directory.

| Method | Initialization | Working directory | Mattermost workflow |
| --- | --- | --- | --- |
| Docker Compose | `python3 init.py` | `examples/quickstart` | `workflows/assistant.md` |
| Kubernetes | `python3 init.py --kubernetes`, then `cd kubernetes` | `examples/quickstart/kubernetes` | `bot/workflows/assistant.md` |

The script creates `.env`, [`orpheus.toml`](../configuration/profiles.md) and a [workflow](../integrations/mattermost/workflow.md). It generates an Orpheus API key and an encryption key. For Compose it also generates a database password. Existing files are preserved.

## Fill in the settings {#settings}

Set [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key) in `.env`. Keep a backup of the [encryption key](../operations/backup.md) in secure storage. Keep `.env` private.

**Telegram.** Leave `MATTERMOST_BOT_TOKEN` empty. Skip the Mattermost workflow. After starting the core, configure the separate connector project for [Compose](../integrations/telegram/connect.md#compose) or [Kubernetes](../integrations/telegram/kubernetes.md).

**Mattermost.** Set [`MATTERMOST_BOT_TOKEN`](../integrations/mattermost/connect.md) in `.env`. In the workflow file, replace `https://chat.example.com` in [`mattermost.base_url`](../reference/mattermost.md#workflow-mattermost-base-url) with your Mattermost HTTPS address.

## If Mattermost is not installed

On a Linux server with Docker, download the official stack:

```sh
git clone https://github.com/mattermost/docker.git mattermost-server
cd mattermost-server
cp env.example .env
mkdir -p volumes/app/mattermost/{config,data,logs,plugins,client/plugins,bleve-indexes}
sudo chown -R 2000:2000 volumes/app/mattermost
```

Set [`DOMAIN`](https://docs.mattermost.com/deployment-guide/server/deploy-containers), the PostgreSQL password and a pinned [`MATTERMOST_IMAGE_TAG`](https://docs.mattermost.com/deployment-guide/server/deploy-containers) in [`.env`](https://docs.mattermost.com/deployment-guide/server/deploy-containers). Start the services:

```sh
docker compose -f docker-compose.yml -f docker-compose.without-nginx.yml up -d
```

Point your domain's HTTPS reverse proxy to port 8065 and preserve WebSocket connections. Open the site and create an administrator, team and test channel. Then create the bot using the connection guide. See the [Mattermost guide](https://docs.mattermost.com/deployment-guide/server/deploy-containers) for TLS and network details.

Continue with [Docker Compose](launch.md) or [Kubernetes](kubernetes.md).
