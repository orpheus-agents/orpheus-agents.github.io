# Telegram on Kubernetes

Start the [core and web interface](../../getting-started/kubernetes.md), [configure the agent](../../getting-started/mattermost.md#agent) and [create the bot and Telegram service](connect.md#bot). Mattermost is optional. If the bot is running in Compose, stop it before starting it in the cluster.

## Prepare the database and settings {#prepare}

Create a separate empty PostgreSQL 16 database for the connector. You can use the core database server. Make a separate role the database owner and grant it `USAGE` and `CREATE` on the migration schema. Keep the core database URL out of the connector settings.

Open the [example directory](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram/kubernetes) in your [local repository copy](../../getting-started/requirements.md#download). Run the commands from `examples/telegram/kubernetes`. The example uses the same `orpheus` namespace as the core. Verify the context and [restrict access](../../operations/kubernetes.md#access).

Use the core namespace. If it has a different name, replace `-n orpheus` with `-n YOUR_NAMESPACE` in every setup, troubleshooting, shutdown and upgrade command. The address `http://orpheus-api:8000` resolves to the Service in the connector’s namespace.

```sh
kubectl config current-context
(umask 077 && cp -n .env.example .env)
mkdir -p workflows
cp -n ../assistant.md.example workflows/assistant.md
```

Fill in `.env` with one unquoted variable per line. Keep tokens and passwords out of the workflow, which goes into a ConfigMap.

| [Variable](../../reference/telegram.md#environment) | Value |
| --- | --- |
| `DATABASE_URL` | Connection string for the Telegram database as reached from the pods. Keep the provider’s TLS parameters. Connect directly or use session pooling. Allow one extra connection for the lock |
| `ORPHEUS_API_KEY` | Core API key. For the quick start copy only this key from `examples/quickstart/kubernetes/.env` |
| `TELEGRAM_BOT_TOKEN` | Same token as in the [Telegram service](connect.md#bot) |
| `TELEGRAM_LANGUAGE` | `en` or `ru` for connector messages |

If the core runs on another network, adjust [`ORPHEUS_BASE_URL`](../../reference/telegram.md#env-orpheus-base-url) in `telegram.yaml`. It defaults to `http://orpheus-api:8000`. Use HTTPS outside trusted networks. Allow the connector and sandboxes to reach `api.telegram.org`. No public Ingress is required.

```sh
kubectl -n orpheus create secret generic orpheus-telegram --from-env-file=.env
```

## Run migrations {#migrate}

```sh
kubectl -n orpheus create -f migrate.yaml
kubectl -n orpheus wait --for=condition=complete job/orpheus-telegram-migrate --timeout=180s
```

Wait for the Job to succeed. On timeout, check `kubectl -n orpheus describe job orpheus-telegram-migrate` and `kubectl -n orpheus logs job/orpheus-telegram-migrate`. If the Job failed, fix the cause, [replace the Secret](#secret) if needed, delete the failed Job and rerun migrations.

## Start the bot and apply workflows {#start}

```sh
kubectl -n orpheus apply -k .
kubectl -n orpheus rollout status deployment/orpheus-telegram --timeout=180s
```

On first startup, [send `/id` and allow your user ID](connect.md#test). After editing `workflows/assistant.md`, repeat both commands above. List any extra [routing files](workflow.md) in `kustomization.yaml`. A content change updates the ConfigMap name and triggers pod replacement.

If the pod is not ready, check [logs and events](../../operations/kubernetes.md#check). To inspect [health and metrics](operations.md#probes) locally, keep port forwarding active and request `http://localhost:8082/readyz` and `http://localhost:8082/metrics` from another terminal.

```sh
kubectl -n orpheus logs deployment/orpheus-telegram --tail=100
kubectl -n orpheus port-forward deployment/orpheus-telegram 8082:8080
```

## Replace the Secret {#secret}

Update the connector’s **complete** `.env` file. When rotating the token also update the [bot service](connect.md#bot) in Orpheus. Run the first command to replace the Secret. Only restart a running Deployment.

```sh
kubectl -n orpheus create secret generic orpheus-telegram --from-env-file=.env --dry-run=client -o yaml \
  | kubectl -n orpheus replace -f -
kubectl -n orpheus rollout restart deployment/orpheus-telegram
kubectl -n orpheus rollout status deployment/orpheus-telegram --timeout=180s
```

## Stop or upgrade the connector {#upgrade}

Pause new work with [`draining: true`](../../reference/telegram.md#workflow-draining), [apply the workflow](#start) and wait for active runs and delivery to finish. Take a [backup](../../operations/backup.md) before upgrading.

```sh
kubectl -n orpheus scale deployment orpheus-telegram --replicas=0
kubectl -n orpheus wait --for=delete pod -l app=orpheus-telegram --timeout=180s
```

### Upgrade a stopped connector {#upgrade-stopped}

Verify that no `orpheus-telegram` pods are running. Wait for migrations to succeed before applying the Deployment.

For an upgrade, use the same image tag in `migrate.yaml` and `telegram.yaml`. Save the completed Job logs, run `kubectl -n orpheus delete job orpheus-telegram-migrate` and [repeat migrations](#migrate). Keep the connector stopped if migration fails.

### Resume operation {#resume}

To resume, wait for the core to be ready, clear `draining` and [apply the manifests](#start). Keep one replica and the `Recreate` strategy to avoid two processes polling the same bot. [Verify a task](../../getting-started/first-task.md#telegram).
