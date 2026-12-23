# Apply configuration changes

In Kubernetes, [update the ConfigMap through Kustomize](../../operations/kubernetes.md#config). In Docker Compose, validate the workflow directory and signal the connector.

```sh
docker compose run --rm --no-deps mattermost validate
docker compose kill -s SIGHUP mattermost
```

`SIGHUP` reloads the entire directory. If any file is invalid, the previous configuration remains active. Mount the whole directory in Compose, as in the quick start.

| Change | Action |
| --- | --- |
| Workflow instructions or policy | Validate and send SIGHUP |
| [Hashtag mapping](workflow.md#profile-tags) | Validate and send SIGHUP. The new mapping applies when a thread first calls the bot |
| Profile or account settings | Apply through [Settings](../../configuration/profiles.md). New sessions use the updated profile and account binding. No restart is needed |
| [Service settings](../../configuration/secrets.md#changes) | New processes use the current settings. The broker reads a rotated key on the next request |
| New AgentBox build under the selected template name/tag | New sandboxes use the updated build. No connector reload is needed |
| Template catalog record, activity or description | Apply through [Web or API](../../configuration/templates.md#manage). No API or worker restart is needed. Accepted sessions keep their settings |
| Environment, token or new connection | Recreate the connector container |

When rotating the [quick-start](../../getting-started/requirements.md#settings) bot token, update both copies. Replace the secret for `MATTERMOST_BOT_TOKEN` in the [mattermost service](../../configuration/secrets.md#changes) for file hooks. Set the same token in `MATTERMOST_BOT_TOKEN` in the connector’s `.env`. In Compose, run `docker compose up -d --force-recreate mattermost`. In Kubernetes, [replace the Secret and restart the connector](../../operations/kubernetes.md#config). Verify an attachment transfer. For a planned rotation, wait for all hooks and agents that received the old token directly to finish before revoking it.

Changing [`files.service`](../../reference/mattermost.md#workflow-files-service) starts a new session on the next request. Pending submissions retry with their original workflow. [`draining`](../../reference/mattermost.md#workflow-draining) pauses these retries. Keep the previous service, token and required worker variables until admission resumes and retries, hooks and [file delivery](files.md#delivery) finish. Then revoke the old token.

Existing sessions keep their accepted settings and sandbox. If a conversation needs updated settings under the same profile name, a new service definition or a new sandbox build, increase [`revision`](../../reference/mattermost.md#workflow-revision) and reload the workflow. The next request starts a new session. Ordinary template or tool updates do not require this reset.

Changing instructions, the default profile or template, or the selected services changes the effective revision. Reordering service codes or editing only the hashtag mapping keeps the revision. When the revision changes, current work finishes and the next request starts a new session.

In a replacement session, the connector reuses the profile and any template explicitly selected by hashtag. This choice survives edits to the opening post, connector restarts and sandbox replacement. For each setting inherited from the workflow, the replacement uses the current default.

After correcting an unknown profile, template or service, increase `revision` and reload. The connector retries the rejected input without a restart. Rejection notices are deduplicated by revision, reason and input.

## Remove a workflow

First set [`draining: true`](../../reference/mattermost.md#workflow-draining). The connector stops admitting new work and delivers accepted results. Wait for completion, then remove the file and reload. Immediate removal can cancel active work. The bot leaves private channels that no longer have a matching workflow. Disabling private-channel access has the same effect.

Run one connector instance for each Mattermost server and bot identity. Replace it sequentially during updates.

## Recovery after downtime {#recovery}

At startup or workflow reload, channel history is read from [`reconcile_from`](../../reference/mattermost.md#workflow-reconcile-from). Later polls inspect posts created in the last seven days, never before `reconcile_from`. This includes recent replies to old threads. Each selected thread is loaded in full.

Orpheus session discovery uses the latest run's creation time: the first successful scan after startup or reload covers 21 days, later scans cover seven. These windows do not depend on sandbox retention. Already known active work and pending delivery remain tracked outside the windows.

After more than seven days without channel access, or a missed edit event on an older post, periodic polling may not find the work. Another thread event or a startup/reload scan can rediscover it. Check affected threads after a prolonged outage. Live events have priority over archive recovery, while recovery continues in the same worker pool.
