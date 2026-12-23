# Deploy on Kubernetes

For a trial, follow the [quick start](../getting-started/kubernetes.md). For a long-running installation, start with the [same manifests](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/quickstart/kubernetes). Run commands from `examples/quickstart/kubernetes` in the intended cluster context. If you use a custom namespace, replace `-n orpheus` with `-n YOUR_NAMESPACE` in every command.

## What runs in the cluster

| Resource | Purpose |
| --- | --- |
| Job `orpheus-migrate` | Updates the existing PostgreSQL schema before application startup |
| Deployment and Service `orpheus-api` | Accept requests from Web and the connector on port 8000 |
| Deployment `orpheus-worker` | Executes tasks via AgentBox. No inbound port is required |
| Deployment and Service `orpheus-web` | Serve browsers on port 8080 and proxy requests to the API |
| Deployment `orpheus-mattermost` | Receives Mattermost messages and posts replies. Start it separately after configuring the agent |

For [Telegram](../integrations/telegram/kubernetes.md) use the separate `examples/telegram/kubernetes` directory. Its `orpheus-telegram-migrate` Job and `orpheus-telegram` Deployment use a dedicated database and Secret. Skip Mattermost steps below if you did not start it.

Your infrastructure provides the database and backups. Use managed or self-hosted PostgreSQL with [migration permissions](../getting-started/kubernetes.md#database). The agent runs in an AgentBox sandbox outside the cluster.

## Configure access before deployment {#access}

1. Allow the core and migrations to reach the database, and the API and worker to reach AgentBox. Check DNS, routing and certificates. Allow connectors to reach the Orpheus API and their messenger, plus the dedicated database for Telegram. Check sandbox access to [Mattermost](../integrations/mattermost/files.md) or [Telegram](../integrations/telegram/kubernetes.md#prepare). File import during active runs also requires connector access to AgentBox.
2. Restrict inbound traffic in the cluster. Keep the API, system port 9100, connector probe port and PostgreSQL on the internal network. Allow access only to the required clients and monitoring systems.
3. In `api.yaml`, switch from anonymous access to [SAML](sso.md), mount IdP metadata, the certificate and the private key. Set [`ORPHEUS_PUBLIC_URL`](../reference/environment.md#env-orpheus-public-url) to the external Web HTTPS origin. Restrict access at the IdP.
4. Route the domain through your cluster’s Gateway or Ingress to `orpheus-web:8080`. Apply the [HTTPS and SSE settings](network.md). The optional [HTTP broker](../configuration/secrets.md#broker) needs a separate domain and process outside the base stack.

DNS, certificates, public address allocation and managed database connectivity depend on the platform. Keep cluster settings in a [Kustomize overlay](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/). When using an overlay, pass its directory to `-k` on each apply.

## Apply configuration {#config}

Use your organization’s store for [secrets](https://kubernetes.io/docs/concepts/configuration/secret/). Restrict access to read Secrets and create pods. Verify encryption at rest in the cluster. Preserve [Orpheus encryption keys](backup.md) when moving clusters or restoring a database.

| Change | How to apply |
| --- | --- |
| [`orpheus.toml`](../configuration/profiles.md) or shared [API and worker settings](../reference/environment.md) | Update the file or `kustomization.yaml` and run `kubectl -n orpheus apply -k .` |
| [Mattermost workflow](../integrations/mattermost/reload.md) | Edit `bot/workflows/assistant.md`. List any new files in `bot/kustomization.yaml`. Run `kubectl -n orpheus apply -k bot` |
| Telegram | [Apply workflows](../integrations/telegram/kubernetes.md#start) or [replace the Secret](../integrations/telegram/kubernetes.md#secret) from the Telegram directory |
| Core database password, Mattermost token or core API key | Update the `orpheus` Secret and restart the Deployments that use the changed value. When rotating the bot token, [update the service too](../integrations/mattermost/reload.md) |

Kustomize appends a content hash to each ConfigMap name. A file change updates the Deployment reference and replaces its pods. Containers [read Secret values in environment variables at startup](https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/).

If you created the quick-start Secret from `.env`, update the **complete** file, preserving the other keys. The first command replaces the contents of the Secret. Run the second only for a running Mattermost connector. When rotating the core API key, update the [Telegram Secret](../integrations/telegram/kubernetes.md#secret) too.

```sh
kubectl -n orpheus create secret generic orpheus --from-env-file=.env --dry-run=client -o yaml \
  | kubectl -n orpheus replace -f -
kubectl -n orpheus rollout restart deployment/orpheus-mattermost
```

## Verify the deployment {#check}

```sh
kubectl -n orpheus get pods,services,jobs
kubectl -n orpheus get events --sort-by=.metadata.creationTimestamp
kubectl -n orpheus logs deployment/orpheus-api --tail=100
kubectl -n orpheus logs deployment/orpheus-worker --tail=100
kubectl -n orpheus logs -l 'app in (orpheus-mattermost,orpheus-telegram)' --prefix --tail=100
```

If a pod fails to start, run `kubectl -n orpheus describe pod POD_NAME`. If a container restarted, add `--previous` to the pod log command.

API readiness uses `/ready` and liveness uses `/health`. The connector uses `/readyz` and `/healthz` respectively. The worker has no HTTP probe. Check that a [test task](../getting-started/first-task.md) completed and its reply reached the chat. Provide internal access to the system port for [metrics collection](monitoring.md#service-metrics).

Follow the [replica limits](scaling.md). Keep one replica per bot and the [Recreate strategy](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#recreate-deployment) so a Deployment update terminates the old pod before starting the new one.

## Stop the applications {#stop}

Set `draining: true` for deployed bots and apply the [Mattermost](#config) or [Telegram](../integrations/telegram/kubernetes.md#start) workflow. Pause other sources. Wait for runs and replies to finish. Take a [backup](backup.md) before upgrading.

Scale down each installed connector. For Telegram run `kubectl -n orpheus scale deployment orpheus-telegram --replicas=0`. For Mattermost run `kubectl -n orpheus scale deployment orpheus-mattermost --replicas=0`. Then stop the core.

```sh
kubectl -n orpheus wait --for=delete pod -l 'app in (orpheus-mattermost,orpheus-telegram)' --timeout=180s
kubectl -n orpheus scale deployment orpheus-web orpheus-worker orpheus-api --replicas=0
kubectl -n orpheus get pods
```

Confirm that the application pods have terminated. The database, Secret and ConfigMaps remain in place. To resume without an upgrade, restore the desired API, worker and Web replica counts. Once they are ready, clear `draining` and apply the bot configuration with one replica.

## Upgrade {#upgrade}

1. [Stop the applications](#stop). Use the same core image tag in `migrate.yaml`, `api.yaml` and `worker.yaml`. Update the images in `web.yaml` and `bot/mattermost.yaml`.
2. Save the previous migration logs. Check that the Job finished and remove it with `kubectl -n orpheus delete job orpheus-migrate` so its old completion status cannot be mistaken for a successful upgrade.
3. [Run migrations](../getting-started/kubernetes.md#migrate). If they fail, keep applications stopped and inspect the database. Rolling back an image alone does not revert the schema.
4. [Start the API, worker and Web](../getting-started/kubernetes.md#start). Check SSO. Run the separate [Telegram migrations](../integrations/telegram/kubernetes.md#upgrade-stopped) if upgrading the connector. Clear `draining` and apply [Telegram](../integrations/telegram/kubernetes.md#start) or [Mattermost](../getting-started/mattermost.md#start) manifests. Verify the reply in chat and resume intake.
