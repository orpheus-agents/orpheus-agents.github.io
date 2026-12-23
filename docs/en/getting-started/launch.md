---
next:
  text: Configure the agent and start the bot
  link: /en/getting-started/mattermost
---

# Start with Docker Compose

[Prepare the configuration](requirements.md#download) and open `examples/quickstart`. Make sure Docker is running. The [Compose stack](https://github.com/orpheus-agents/orpheus-agents.github.io/blob/main/examples/quickstart/compose.yaml) starts PostgreSQL and runs migrations before starting the API and worker.

```sh
docker compose config --quiet
docker compose pull db migrate api worker web
docker compose up -d --wait db api worker web
curl -fsS http://localhost:9100/ready
```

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

Continue to [configure the agent and start the bot](mattermost.md).

You can also [connect Telegram](../integrations/telegram/connect.md#compose) to this installation. The connector runs in a separate Compose project. Without a Mattermost token, start only the named services above. Running `docker compose up` without service names also starts Mattermost.
