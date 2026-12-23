# Service management and updates

Run core commands from `examples/quickstart`. For a cluster follow the [Kubernetes procedure](kubernetes.md#upgrade).

Before restarting the core, wait for replies to be delivered and stop the bots you use. For Telegram run `docker compose stop telegram` in `examples/telegram`. For Mattermost run `docker compose stop mattermost` in `examples/quickstart`.

```sh
docker compose ps -a
docker compose logs --tail=100 api worker
docker compose stop web worker api db
docker compose up -d --wait db api worker web
```

After the core starts, run `docker compose up -d --wait telegram` in `examples/telegram` or `docker compose up -d --wait mattermost` in `examples/quickstart`.

`ps -a` also shows completed migrations. `stop` stops containers. `down` additionally removes containers and the network. The database volume remains unless `-v` is supplied.

## Update

1. Set `draining: true` and apply the [Telegram](../integrations/telegram/operations.md#reload) or [Mattermost](../integrations/mattermost/reload.md) workflow.
2. Stop admission from custom connectors. For [GitLab](../integrations/gitlab/operations.md) and [GitHub](../integrations/github/connect.md#results) reviews, run `docker compose stop review` in each deployed example directory. Accepted runs continue in Orpheus.
3. Wait for active runs and delivery to finish. Stop your bots with the commands above.
4. Back up the database and configuration.
5. Check backups of the [encryption keys](backup.md) for session data and service credentials.
6. Change image versions in [`.env`](../getting-started/requirements.md#settings).
7. Stop application services, pull images, migrate and start again:

```sh
docker compose stop web worker api
docker compose pull db migrate api worker web
docker compose run --rm migrate
docker compose up -d --force-recreate --wait api worker web
```

8. Check [core readiness](monitoring.md) and Web sign-in. Clear `draining`. For Mattermost run `docker compose pull mattermost` and `docker compose up -d --force-recreate --wait mattermost` in `examples/quickstart`. For Telegram [upgrade the image](../integrations/telegram/operations.md#image) or [start the existing version](../integrations/telegram/connect.md#start) in `examples/telegram`.
9. Verify a [test task](../getting-started/first-task.md). Run `docker compose up -d review` in each review directory and verify publication.

A plain `restart` does not apply changed Compose environment settings. Recreate containers instead. When updating a profile or template, account for the [workflow revision](../integrations/mattermost/reload.md).

Investigate failed migrations before starting applications. Rolling back an image does not roll back the database.
