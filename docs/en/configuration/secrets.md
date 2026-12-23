# Access and secrets

## Configure services {#services}

Open **Settings → Services → Add service** or use [POST /api/v1/services](../reference/api/create-service.md). Orpheus stores service settings and encrypted secrets in PostgreSQL. Workflows and Space schedules select services by code. Choose a stable code matching `[a-z][a-z0-9_-]{0,63}`. The code is fixed after creation. Orpheus assigns the UUID.

The Web form defaults to [**Broker**](#broker). In an API request, set [`delivery`](../reference/api/schema-createservice.md) explicitly to `direct` or `broker`.

In this example the Helpdesk client receives a permanent key. Enter a name, the code `helpdesk`, a description and the endpoint `https://helpdesk.example.com`. Choose **Direct** delivery.

| Section | Setting | What the client receives |
| --- | --- | --- |
| Environment | `HELPDESK_URL` from the endpoint | Full URL including its path |
| Environment | `HELPDESK_HOST` from the host | Host including any port |
| Environment | `REGION` from text | A public value such as `eu` |
| Credentials | ENV name `HELPDESK_TOKEN` and secret value | Permanent key |

Assign each ENV name once within a service. Keep secrets out of public fields. The API never returns secret values. Restrict access to trusted operators. Any signed-in Web user can redirect saved credentials or send them directly to a sandbox. Use anonymous access only in an isolated trusted deployment.

### Credentials in the API {#credential-fields}

In Web, enter the ENV name and secret. In the API, use a shared field name such as `key` to link them.

When [creating a service](../reference/api/create-service.md) or [adding fields](../reference/api/update-service.md), include each new field in two maps in the same request. Map the field to a client ENV name in `credentials` and to its value in `secrets`. A PATCH replaces the entire `credentials` map when supplied. Send only new or rotated values in `secrets`.

```json
{
  "code": "helpdesk",
  "name": "Helpdesk",
  "description": "Read support tickets",
  "delivery": "direct",
  "endpoint": "https://helpdesk.example.com",
  "environment": {"HELPDESK_URL": {"from": "endpoint"}},
  "credentials": {"key": "HELPDESK_TOKEN"},
  "secrets": {"key": "example-only"}
}
```

Select the service when [creating a session](../reference/api/create-session.md).

```json
{
  "template": "codex",
  "services": ["helpdesk"]
}
```

This JSON is the value of [`configuration.sandbox`](../reference/api/create-session.md). The agent and session hooks receive the selected variables. Registering a service alone does not grant it to every session.

[GET /api/v1/services](../reference/api/get-services.md) returns one page of services ordered by code, including UUID, delivery, broker settings and client ENV names.

The default page size is 50. Set `limit` to a value from 1 to 200. To move forward or back, pass `next_cursor` or `prev_cursor` as `cursor` with the same filters. A `null` cursor means there are no more pages in that direction.

Use `?search=git` to match part of a code, name or description. To look up known services, pass up to 50 distinct codes, for example `?code=gitlab&code=grafana`. The `search` and `code` filters are mutually exclusive.

If only `gitlab` exists in this example, the lookup returns `200` with only `gitlab` in `items`. To find missing services, compare the requested codes with the codes across all response pages.

Send unique codes when creating a session or run. An unknown code returns `422 unknown_service`. [Session](../reference/api/get-session.md) and [run](../reference/api/get-run.md) responses return [references](../reference/api/schema-serviceref.md) with the code and the database UUID recorded at admission. A missing or deleted link has `id: null`.

List codes in the `services` field of a [Mattermost](../reference/mattermost.md#workflow-services), [Telegram](../reference/telegram.md#workflow-services), [GitLab](../reference/gitlab-review.md#workflow-services) or [GitHub](../reference/github-review.md#workflow-services) workflow. In [Space](../space/schedules.md#environment), select services per schedule. Schedule editors can select any catalog entry, including a service with a Space API key. The external token retains its permissions.

## HTTP broker {#broker}

1. Run `orpheus migrate up`. Connect the API, worker and broker to the same [database](../reference/environment.md#env-database-url). Only the API and worker need [`orpheus.toml`](profiles.md) for credential stores.
2. Generate an independent key with `openssl rand -base64 32 | tr '+/' '-_'`. Keep the final `=`. Share this [`BROKER_ENCRYPTION_KEY`](../reference/environment.md#env-broker-encryption-key) only between the API and broker. Store a backup separately from the database.
3. Generate a key with `openssl rand -base64 32 | tr '+/' '-_'`. Supply the result including the final `=` as [`BROKER_SIGNING_KEY`](../reference/environment.md#env-broker-signing-key) only to the worker and broker. Changing this key invalidates issued tokens.
4. Set [`BROKER_PUBLIC_URL`](../reference/environment.md#env-broker-public-url) to `https://broker.example.com` on the worker. Route the entire origin to port 8000 on the broker. Preserve escaped paths and queries. Disable caching, raw URL logging and request and response buffering. Test trailers and early replies during uploads. The broker closes idle connections after 90 seconds. Set a shorter idle timeout on the proxy, for example 60 seconds. Keep the [broker system port](../operations/monitoring.md#broker) private.
5. In Kubernetes, allow the broker at least 10 seconds after `preStop` to drain transfers and record history. With a three-second hook, set `terminationGracePeriodSeconds` to at least 13.
6. Restart the API and worker with these settings. Start `orpheus broker`.

For Helpdesk, select **Broker**, choose header authentication and enter `X-API-Key`. Keep the real endpoint and the key in the service. Map the client URL to the endpoint so Orpheus can substitute the broker address. Save the service. Start a session with it and ask the agent to read an accessible ticket. Check the Helpdesk response in [broker requests](../web/sessions.md#broker).

The client receives the broker URL with the original path in `HELPDESK_URL` and a signed session and service token in `HELPDESK_TOKEN`. The broker checks access on each request and substitutes the permanent key. Use one authentication method.

| `broker` in the [API request](../reference/api/create-service.md) | What the client sends |
| --- | --- |
| `{"auth":"header","header":"X-API-Key"}` | Token in the named header. Define one credential |
| `{"auth":"bearer"}` | `Authorization: Bearer <token>`. Define one credential |
| `{"auth":"basic"}` | HTTP Basic with username `broker` and the token as password. Define `credentials.username` and `credentials.password` |

Access requires a ready sandbox and an authorized agent launch, agent execution or hook. Launch access lasts up to five minutes. Pausing suspends access. Anyone with a copy of the token can use it outside the sandbox during authorized periods, including future runs of this session. Access covers every path on the service. The service itself may return secrets in its response.

The broker removes `Cookie` and `Set-Cookie`. Redirects within the same scheme, host and port become paths on the broker. For other destinations the broker keeps the 3xx status and body but removes `Location`. Handle file downloads that depend on such redirects separately. Send the token only to the configured HTTPS broker origin. Check the scheme, host and port before forwarding any credentials on redirects.

## Individual variables {#individual-variables}

To pass an additional variable through [`env_from`](../reference/api/create-session.md), set it on the worker and add its name to [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist) on both the API and worker. Selecting a service does not extend this list.

When services or explicit settings in the same scope assign the same client variable, the worker combines equal values. Conflicting values prevent the process from starting. A run-scoped assignment overrides the session assignment for run hooks.

## Hook-only secrets {#hook-secrets}

Top-level [`services`, `env` and `env_from`](../reference/api/create-session.md) in session creation and [run creation](../reference/api/create-run.md) requests are available only to [`before_run`](hooks.md#hook-before-run) and [`after_run`](hooks.md#hook-after-run) for that run. They are not passed to the agent or `after_create`. For example, `"services": ["helpdesk"]` at the request's top level gives publication hooks helpdesk access. Do not write these secrets to agent-readable files or hook output.

This scope applies to the current request, not to the service globally. Catalog services can also be selected for agents in other sessions, including Space schedules. To keep a token out of service selectors, leave its name outside the catalog, permit it through [`HARNESS_ENV_ALLOWLIST`](../reference/environment.md#env-harness-env-allowlist), and pass it through top-level `env_from`. This does not restrict trusted API clients that can explicitly select permitted ENV names.

## Apply catalog changes {#changes}

Open a service by [UUID](../reference/api/get-service.md). Choose **Replace** next to one field or [update](../reference/api/update-service.md) just that field with `{"secrets":{"key":"example-only"}}`. Review the destination before saving. Changing the endpoint, delivery or variable names can reuse saved values. Removing a field deletes its secret.

When [updating via API](../reference/api/update-service.md), each supplied map except `secrets` replaces the previous map in full. To switch from broker to direct delivery, send `{"delivery":"direct","broker":null}`.

Each new process uses the current settings for its codes. A running direct client keeps its environment. A broker client uses the updated upstream key on its next request. [Deleting the service](../reference/api/delete-service.md) interrupts broker access for existing tokens.

Before deleting a service, remove its code from workflows, file hook settings and Space schedules. Wait for queued and active runs and their hooks to finish. Include [pending Mattermost submissions](../integrations/mattermost/reload.md) that retry with the original workflow.

Recreating the same code assigns a new UUID. Requests with the old broker tokens return `403`.

To start the agent with a new environment, create a new session. In Mattermost, increase the workflow's [`revision`](../integrations/mattermost/reload.md). In Space, [reset context](../space/schedules.md) for a schedule that reuses its session. Changing selected service codes also starts fresh context on the next eligible execution.

Explicit [`sandbox.env`](../reference/api/create-session.md) values are encrypted in the database with [`ENV_ENCRYPTION_KEY`](../reference/environment.md#env-env-encryption-key). Preserve this key across restarts and back it up separately from the database. Reserved system names, including [`OPENAI_API_KEY`](authentication.md#api-key), [`AGENTBOX_API_KEY`](../reference/environment.md#env-agentbox-api-key) and reserved [`ORPHEUS_*`](../reference/environment.md) names, cannot be arbitrary secrets.

[Publish through a hook](../integrations/custom/helpdesk-hook.md)
