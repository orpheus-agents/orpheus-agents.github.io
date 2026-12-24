# GitHub PR review configuration

The [GitHub connector](../integrations/github/connect.md) reads environment variables at startup. They take precedence over a local `.env` file.

## Connection {#connections}

| Variable | Default | Purpose |
| --- | --- | --- |
| `GITHUB_TOKEN` | Required | Token of the user who receives review requests |
| `GITHUB_REPOSITORIES` | All writable repositories | Comma-separated polling filter, for example `team/api,team/web`. Archived and disabled repositories are excluded |
| `ORPHEUS_BASE_URL` | Required | Orpheus API base URL without `/api/v1` |
| `ORPHEUS_API_KEY` | Required | One of the [Orpheus service keys](environment.md#env-public-api-keys) |
| `ORPHEUS_WEB_BASE_URL` | `ORPHEUS_BASE_URL` | Web address for session links |
| `WORKFLOWS_DIR` | `workflows` | Markdown directory. The Compose example sets `/var/app/workflows` |

## Process and limits {#process}

Specify intervals and timeouts in positive whole seconds.

| Variable | Default | Purpose |
| --- | --- | --- |
| `POLL_INTERVAL_SECONDS` | `30` | GitHub polling interval |
| `MAX_CONCURRENT_REVIEWS` | `4` | Concurrent reviews, 1–1024. Account for [Orpheus capacity](../operations/scaling.md) |
| `HTTP_TIMEOUT_SECONDS` | `30` | HTTP request timeout |
| `RUN_TIMEOUT_SECONDS` | `3600` | Agent run timeout |
| `HOOK_TIMEOUT_SECONDS` | `300` | Hook timeout |
| `SHUTDOWN_TIMEOUT_SECONDS` | `20` | Time allowed for connector shutdown |
| `MAX_SESSION_REQUEST_BYTES` | `1048576` | Workflow and session request size limit, 1–16777216 bytes. Check the [API limit](environment.md#env-max-request-bytes) |
| `RECONCILE_WORKER_COUNT` | `4` | Concurrent reconciliation tasks, 1–64 |
| `RECONCILE_QUEUE_CAPACITY` | `128` | Reconciliation queue size, 1–4096 |
| `LOG_LEVEL` | `error` | Set to `info` for diagnostics |
| `APP_MODE` | `prod` | Operating mode, `prod` or `dev` |

## Workflow fields {#workflow}

Write the review instructions below the YAML in the [workflow file](../integrations/github/connect.md). This text is required. The `repositories` field selects rules within the polling scope. It cannot grant additional access.

| Field | Purpose |
| --- | --- |
| `id` | Unique name matching `[a-z0-9][a-z0-9_-]{0,79}` |
| `repositories` | Nonempty list of case-insensitive `owner/repo` names. A repository can appear in only one list. One general workflow may omit this field |
| `profile` | [Profile](../configuration/profiles.md) name |
| `model` | Optional override for the profile model |
| `sandbox_template` | [Sandbox template](../configuration/templates.md) name |
| <span id="workflow-services"></span>`services` | Explicit list of unique [service codes](../configuration/secrets.md#services). Use `[]` for none |
| <span id="workflow-git-clone-filter"></span>`git_clone_filter` | Only `"blob:none"` is accepted. Omit for a new full clone. See [Partial clone](../integrations/github/connect.md#partial-clone) |
| `language` | Optional language tag for agent text, for example `en` |
| `notes.success` | Optional review summary template. <code v-pre>{{ .FindingsCount }}</code> gives the number of confirmed findings |
| `notes.fail` | Optional failure template. <code v-pre>{{ .Reason }}</code> gives the public reason and <code v-pre>{{ .SessionURL }}</code> the session link when available |

The connector saves comment templates with the session. To keep error details out of the PR, set `notes.fail` without <code v-pre>{{ .Reason }}</code>.

For an incomplete review, the connector writes its own warning without using `notes.success` or `notes.fail`. It shows the confirmed finding count, the first ten unfinished checks in ID order and the number remaining. An empty or invalid description gets a generic sentence in its place. If space is tight, the list stops at the first description that cannot fit in full. If none fit, the connector tries a short warning with both counts. If the findings and short warning still exceed the limit, publication fails and the PR receives no findings.

Describe the check and obstacle in one public line of plain UTF-8 text up to 512 bytes. For example, “API compatibility could not be checked because the previous schema was unavailable.” Omit links, mentions, HTML, control characters, logs and private data. The connector treats `//` as a link indicator.

Check descriptions stay in the agent’s language. The heading, counts, fallback and retry prompt use the `language` saved at the start of the review. Values `ru`, `ru-*` and `Russian` select Russian regardless of case. Other values select English. Hook failure reasons follow the same rule with the current workflow language.
