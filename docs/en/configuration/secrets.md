# Access and secrets

## Configure services {#services}

A service defines the address and credentials that a client receives inside its sandbox. Configure the same catalog on API and worker in [`orpheus.toml`](profiles.md).

```toml
[services.helpdesk]
id = "197eeb73-6ceb-42f3-aea9-9b99b0dbbac2"
name = "Helpdesk"
description = "Read support tickets and publish replies."
delivery = "direct"
endpoint = "https://helpdesk.example.com"

[services.helpdesk.credentials]
key = { env = "SUPPORT_READ_TOKEN", as = "HELPDESK_TOKEN" }

[services.helpdesk.environment]
HELPDESK_URL = { from = "endpoint" }
```

Use a code matching `[a-z][a-z0-9_-]{0,63}`. Supply a unique nonzero UUID in `id`, a name, description, `delivery` ([broker](#broker) or direct), an HTTP(S) endpoint and at least one `environment` entry. Use `from = "endpoint"` for the full URL, `from = "endpoint.host"` for the host and optional port, or a string for an ordinary value. Broker delivery requires at least one reference to `endpoint` or `endpoint.host`. For direct delivery each optional credential names a worker ENV source. Use `as` to give the variable a different name in the sandbox.

Set `SUPPORT_READ_TOKEN` on the **Orpheus worker**. The client receives its value in `HELPDESK_TOKEN` and the configured URL in `HELPDESK_URL`. Select the service in [`configuration.sandbox.services`](../reference/api/create-session.md) when creating a session:

```json
{
  "template": "codex",
  "services": ["helpdesk"]
}
```

This JSON is the value of [`configuration.sandbox`](../reference/api/create-session.md). The agent and session hooks receive the selected variables. Registering a service alone does not grant it to every session.

[`GET /api/v1/services`](../reference/api/get-services.md) returns codes, names, descriptions and client-facing `env_names`, sorted by code. Selection lists contain unique codes. An unknown code rejects the whole request with `422 unknown_service`.

[Mattermost workflows](../reference/mattermost.md#workflow-services) select codes through `services`. [GitLab review workflows](../reference/gitlab-review.md#workflow-services) also select services explicitly. In [Space](../space/schedules.md#environment), select services explicitly for each schedule. All catalog entries are available to users who can edit that schedule, including any service containing a Space API key. The external token keeps its own permissions.

## HTTP broker {#broker}

If the Helpdesk client sends its key in `X-API-Key`, replace the `delivery` line under `[services.helpdesk]` above with these two lines. Keep the UUID and the endpoint reference in `environment`.

```toml
delivery = "broker"
broker = { auth = "header", header = "X-API-Key" }
```

1. Run `orpheus migrate up`. Start `orpheus broker` with the same [database](../reference/environment.md#env-database-url) and [TOML](profiles.md) as the API and worker.
2. Supply the permanent `SUPPORT_READ_TOKEN` to the broker. Its source name is reserved against direct services and [manual references](#individual-variables). A missing credential returns `503` for this service alone.
3. Generate a key with `openssl rand -base64 32 | tr '+/' '-_'`. Supply the result including the final `=` as [`BROKER_SIGNING_KEY`](../reference/environment.md#env-broker-signing-key) only to the worker and broker. Changing this key invalidates issued tokens.
4. Set [`BROKER_PUBLIC_URL`](../reference/environment.md#env-broker-public-url) to `https://broker.example.com` on the worker. Route the entire origin to port 8000 on the broker. Preserve escaped paths and queries. Disable caching, raw URL logging and request and response buffering. Test trailers and early replies during uploads. Keep port 9100 private.
5. In Kubernetes, allow the broker at least 10 seconds after `preStop` to drain transfers and record history. With a three-second hook, set `terminationGracePeriodSeconds` to at least 13.

The client receives the broker URL with the original path in `HELPDESK_URL` and a signed session and service token in `HELPDESK_TOKEN`. The broker checks access on each request and substitutes the permanent key. Use one authentication method.

| Setting | What the client sends |
| --- | --- |
| `auth = "header"` and `header = "X-API-Key"` | Token in the named header. Define one credential |
| `auth = "bearer"` | `Authorization: Bearer <token>`. Define one credential |
| `auth = "basic"` | HTTP Basic with username `broker` and the token as password. Define `credentials.username` and `credentials.password` |

Access requires a ready sandbox and an authorized agent launch, agent execution or hook. Launch access lasts up to five minutes. Pausing suspends access. Anyone with a copy of the token can use it outside the sandbox during authorized periods, including future runs of this session. Access covers every path on the service. The service itself may return secrets in its response.

The broker removes `Cookie` and `Set-Cookie`. Redirects within the same scheme, host and port become paths on the broker. For other destinations the broker keeps the 3xx status and body but removes `Location`. Handle file downloads that depend on such redirects separately. Send the token only to the configured HTTPS broker origin. Check the scheme, host and port before forwarding any credentials on redirects. [Inspect requests in Web](../web/sessions.md#broker).

## Individual variables {#individual-variables}

Use [`env_from`](../reference/api/create-session.md) to select an additional worker ENV by name. Permitted sources are the `credentials.*.env` names from direct services and the entries in [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist). Configure this list identically on API and worker.

When services or explicit settings in the same scope assign the same client variable, the worker combines equal values. Conflicting values prevent the process from starting. A run-scoped assignment overrides the session assignment for run hooks.

## Hook-only secrets {#hook-secrets}

Top-level [`services`, `env` and `env_from`](../reference/api/create-session.md) in session creation and [run creation](../reference/api/create-run.md) requests are available only to [`before_run`](hooks.md#hook-before-run) and [`after_run`](hooks.md#hook-after-run) for that run. They are not passed to the agent or `after_create`. For example, `"services": ["helpdesk"]` at the request's top level gives publication hooks helpdesk access. Do not write these secrets to agent-readable files or hook output.

This scope applies to the current request, not to the service globally. Catalog services can also be selected for agents in other sessions, including Space schedules. To keep a token out of service selectors, leave its name outside the catalog, permit it through [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist), and pass it through top-level `env_from`. This does not restrict trusted API clients that can explicitly select permitted ENV names.

## Apply catalog changes {#changes}

Preserve service UUIDs and never reuse them. Restart the API, worker and any broker after changing the catalog. Sessions and runs store selected codes. Each new process receives values from the current catalog and worker environment. A running agent keeps its existing environment.

To start the agent with a new environment, create a new session. In Mattermost, increase the workflow's [`revision`](../integrations/mattermost/reload.md). In Space, [reset context](../space/schedules.md) for a schedule that reuses its session. Changing selected service codes also starts fresh context on the next eligible execution.

Explicit [`sandbox.env`](../reference/api/create-session.md) values are encrypted in the database with [`ENV_ENCRYPTION_KEY`](../reference/environment.md#env-env-encryption-key). Preserve this key across restarts and back it up separately from the database. Reserved system names, including [`OPENAI_API_KEY`](authentication.md#api-key), [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key) and reserved [`ORPHEUS_*`](../reference/environment.md) names, cannot be arbitrary secrets.

[Publish through a hook](../integrations/custom/helpdesk-hook.md)
