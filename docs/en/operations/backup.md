# Data and backups

Back up the database and configuration. Sandbox files and source-system data are outside the Orpheus PostgreSQL database.

| Preserve | Purpose |
| --- | --- |
| PostgreSQL | Sessions, runs, messages, profiles, accounts, service settings and encrypted secrets |
| [`ENV_ENCRYPTION_KEY`](../reference/environment.md#env-env-encryption-key) | Decrypt stored environment values, model API keys and direct credentials |
| [`BROKER_ENCRYPTION_KEY`](../reference/environment.md#env-broker-encryption-key) | Decrypt broker credentials |
| [`orpheus.toml`](../configuration/profiles.md) and [Mattermost workflows](../integrations/mattermost/workflow.md) | Reproduce configuration |
| Dedicated [Telegram](../integrations/telegram/operations.md) database, settings and workflows | Restore conversations, queues and routes |
| Connector settings and workflows for [GitLab](../integrations/gitlab/workflows.md) and [GitHub](../reference/github-review.md) | Restore connections and review rules |
| Secrets and SAML files | Service connections and user sign-in |
| S3 credential store | Account authorization files |

If you use [Space](../space/operations.md), back up its separate database too. It stores schedules, occurrence history and browser sessions. Full agent answers remain in the Orpheus database.

## PostgreSQL backup

From the example Compose directory:

```sh
docker compose exec -T db pg_dump -U orpheus -d orpheus -Fc > orpheus.dump
```

Keep a protected copy away from the server. Test recovery into a separate empty database, not over the live database:

```sh
pg_restore --no-owner --no-acl --dbname="$RESTORE_DATABASE_URL" orpheus.dump
```

Install PostgreSQL client tools for this command. `RESTORE_DATABASE_URL` must point to a test database. Preserve the encryption key and configuration corresponding to the backup.

Restored history does not recreate a deleted sandbox. Do not run a restored worker alongside production against the same tasks. Finished documents and comments should remain in the destination system.

`docker compose down` preserves the volume. `down -v` removes it.

## Space database

From `examples/space`:

```sh
docker compose exec -T db pg_dump -U orpheus_space -d orpheus_space -Fc > orpheus-space.dump
```

Restore this backup to a separate Space database. Keep the test Space worker stopped so restored schedules cannot submit work to production Orpheus.
