# Troubleshooting

Start with `docker compose ps -a`, run details and the relevant service logs.

| Symptom | Check |
| --- | --- |
| Telegram bot does not answer | [Routing and Privacy Mode](../integrations/telegram/workflow.md), [webhook, duplicate polling and bot service](../integrations/telegram/operations.md#diagnostics) |
| Mattermost bot does not answer | Channel membership, mention, [`include_ids`](../reference/mattermost.md#workflow-include-ids), [`reconcile_from`](../reference/mattermost.md#workflow-reconcile-from), token |
| Workflow fails to load | [`validate`](../integrations/mattermost/reload.md), YAML, string [`revision`](../reference/mattermost.md#workflow-revision), overlapping routes |
| [`unknown_profile`](../configuration/profiles.md) | Exact profile name, profile activity and account activity in Settings |
| [`unknown_service`](../configuration/secrets.md#services) | Match the codes in the workflow or Space schedule to **Settings → Services**. For Mattermost, also check [`files.service`](../reference/mattermost.md#workflow-files-service) |
| `environment_unavailable` / `hook_environment_unavailable` | Check that the selected services exist, [`env_from`](../configuration/secrets.md#individual-variables) names are allowed and set on the worker, and assignments to the same variable in one scope agree |
| [`validation_error`](../reference/api/schema-error.md) | [`error.details`](../reference/api/schema-error.md) for the invalid field path |
| [`capacity_exhausted`](../configuration/limits.md) | Active work, pending sandbox cleanup and concurrency limit |
| `sandbox_provision_timeout` | AgentBox availability and worker logs. The [initial provisioning deadline](../reference/environment.md#env-sandbox-provision-timeout-seconds) expires separately from the run timeout |
| `sandbox_cleanup_pending` | The worker is still searching for or deleting the sandbox. Check the [provisioning deadline](../configuration/limits.md), worker logs and AgentBox resources. A complete empty search started at or after the deadline releases the slot. If the ID is known, AgentBox must confirm deletion or absence |
| `sandbox_provision_conflict` | Compare [`sandbox.error`](../reference/api/get-session.md), worker logs and AgentBox resources. If several sandboxes match, Orpheus keeps the slot until the conflict is resolved |
| `hook_timeout` in [`after_run`](../configuration/hooks.md#hook-after-run) | Check sandbox availability and hook duration. If Orpheus starts deleting the sandbox, the slot stays occupied until AgentBox confirms deletion or absence |
| Model authentication error | Account authorization, API/worker access to its S3 store, and model access |
| File preparation error | Mattermost access from AgentBox, Python, file size and [failure stage](../integrations/mattermost/files.md#delivery) |
| Answer arrives without file | [Outbox instructions and file delivery](../integrations/mattermost/files.md) |
| Web reports no access | [`ORPHEUS_BROWSER_AUTH`](../reference/environment.md#env-orpheus-browser-auth), SSO and public origin |
| Updates arrive late | Reverse-proxy SSE buffering and connection state |
| SAML callback returns 401 | Signatures, ACS, time, AuthnStatement and metadata |
| Old model or tools used | Saved session configuration and workflow [`revision`](../reference/mattermost.md#workflow-revision) |

## A broker request failed {#broker}

Open the run's [**Broker** tab](../web/sessions.md#broker). Look up the request ID under `broker_request_id` in the broker logs. Requests rejected before the broker identifies a run have no entry in that run. Search the logs by time and check the [metrics](monitoring.md#broker).

| [Outcome](../reference/api/schema-brokerrequest.md) | What to check |
| --- | --- |
| `upstream` | The service returned the status. For 401 or 403, check its credential and permissions |
| `denied` | For 401, check token signing and the authentication method. Send the token only once. For 403, check that the service is still selected and available [during this run phase](../configuration/secrets.md#broker) |
| `unavailable` | For 503, check database connectivity and broker access to the [decryption key](../reference/environment.md#env-broker-encryption-key). |
| `timeout`, `transport_error`, `client_disconnected` | Check client and run timeouts, connectivity and proxy logs. An interrupted transfer can still show HTTP 200 if headers were already sent |

## Collect diagnostic context

Record the user action, time, session ID and run ID. Read the phase and error code from the [run through the API](../reference/api/get-run.md). If the error includes [`diagnostic_id`](../reference/api/schema-error.md), search the worker logs for the `execution.failure` event with that ID. Check the operation and any diagnostic message it records. If the ID is absent, search by run ID and time.

Check whether a fresh test task reproduces the issue. Remove secrets and unnecessary user data before sharing logs.

Do not start by deleting the database or recreating every session. A publication failure does not mean the agent must repeat its work. First check whether the result already exists in the destination system.

[States and phases](../reference/states.md) · [API errors](../reference/api/conventions.md)
