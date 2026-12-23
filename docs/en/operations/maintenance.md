# Service management and updates

The commands below assume Mattermost. For Telegram alone, skip Mattermost steps and omit `mattermost` from service lists. Wait for reply delivery and run `docker compose stop telegram` in `examples/telegram` before stopping the core. [Start the named core services](../getting-started/launch.md), then [start Telegram](../integrations/telegram/connect.md#start).

Run these commands from the example Compose directory. For a cluster, follow the [Kubernetes upgrade procedure](kubernetes.md#upgrade).

For the separate Telegram project, follow the [connector update procedure](../integrations/telegram/operations.md#reload).

```sh
docker compose ps -a
docker compose logs --tail=100 api worker mattermost
docker compose stop
docker compose up -d
```

`ps -a` also shows completed migrations. `stop` stops containers. `down` additionally removes containers and the network. The database volume remains unless `-v` is supplied.

## Update

1. Set [`draining: true`](../reference/mattermost.md#workflow-draining) on workflows and reload them.
2. Stop admission from custom connectors. For [GitLab](../integrations/gitlab/operations.md) and [GitHub](../integrations/github/connect.md#results) reviews, run `docker compose stop review` in each deployed example directory. Accepted runs continue in Orpheus.
3. Wait for active Orpheus work and Mattermost delivery to finish.
4. Back up the database and configuration.
5. Check backups of the [encryption keys](backup.md) for session data and service credentials.
6. Change image versions in [`.env`](../getting-started/requirements.md#settings).
7. Stop application services, pull images, migrate and start again:

```sh
docker compose stop mattermost web worker api
docker compose pull
docker compose run --rm migrate
docker compose up -d --force-recreate api worker mattermost web
```

8. Verify [`/ready`](monitoring.md), [`/readyz`](monitoring.md), web sign-in and a test task. Disable draining and resume event admission. Run `docker compose up -d review` in each review directory and verify publication.

A plain `restart` does not apply changed Compose environment settings. Recreate containers instead. When updating a profile or template, account for the [workflow revision](../integrations/mattermost/reload.md).

Investigate failed migrations before starting applications. Rolling back an image does not roll back the database.
