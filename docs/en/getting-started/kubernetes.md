---
prev:
  text: Prepare your environment
  link: /en/getting-started/requirements
---

# Start in Kubernetes

[Prepare the configuration](requirements.md#download) and open [`examples/quickstart/kubernetes`](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/quickstart/kubernetes). The commands use Kustomize built into `kubectl`. By the end of this step, you can open Web without a domain, load balancer or TLS certificate.

::: warning Isolated test environments only
The quick start enables [anonymous access](../operations/sso.md). Anyone who can reach Web or the API can read history and change settings. A separate namespace and ClusterIP alone [do not isolate traffic](https://kubernetes.io/docs/concepts/services-networking/network-policies/) inside a cluster. In a shared cluster, [configure access and SSO](../operations/kubernetes.md#access) first.
:::

## Prepare the database and access {#database}

Use an empty PostgreSQL 16 database reachable from the cluster. The migration role needs permission to create tables and indexes in the `public` schema. If your provider restricts extension installation, have an administrator enable `pg_trgm` in the database’s `public` schema in advance.

In `.env`, set [`DATABASE_URL`](../reference/environment.md#env-database-url) to your provider’s connection string. Preserve its TLS parameters. The example uses one role for migrations, the API and the worker. Use an address reachable from the pods. Write unquoted values, one variable per line.

Verify that the current context points to your test cluster. You need permission to create a namespace and resources in it, read logs and forward ports.

```sh
kubectl config current-context
kubectl version
```

Create a dedicated namespace and a [Secret](https://kubernetes.io/docs/concepts/configuration/secret/) from `.env`. If an administrator has provided an empty namespace, skip the first command and substitute its name for `orpheus` after `-n` throughout the guide.

```sh
kubectl create namespace orpheus
kubectl -n orpheus create secret generic orpheus --from-env-file=.env
```

## Run migrations {#migrate}

```sh
kubectl -n orpheus create -f migrate.yaml
kubectl -n orpheus wait --for=condition=complete job/orpheus-migrate --timeout=180s
```

Proceed only after the Job completes successfully. If the wait times out, check the status and logs.

```sh
kubectl -n orpheus describe job orpheus-migrate
kubectl -n orpheus logs job/orpheus-migrate
```

If the Job is running, wait for the result. If it failed, fix the cause and [update the Secret](../operations/kubernetes.md#config) if needed. Delete the failed Job with `kubectl -n orpheus delete job orpheus-migrate` and repeat this step.

## Start Orpheus {#start}

```sh
kubectl -n orpheus apply -k .
kubectl -n orpheus rollout status deployment/orpheus-api --timeout=180s
kubectl -n orpheus rollout status deployment/orpheus-worker --timeout=180s
kubectl -n orpheus rollout status deployment/orpheus-web --timeout=180s
kubectl -n orpheus get pods
```

The API, worker and Web pods should each show `1/1` under `READY`. Expect `Completed` for migrations. If startup stalls, [check events and logs](../operations/kubernetes.md#check).

## Open the web interface {#web}

```sh
kubectl -n orpheus port-forward service/orpheus-web 8085:8080
```

Keep the terminal open. Continue to [configure the agent and start the bot](mattermost.md). If the Web pod restarts, repeat the [port forwarding command](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/).

For Telegram, [configure the agent](mattermost.md#agent) and use the [separate manifests](../integrations/telegram/kubernetes.md). Run those commands in a second terminal.
