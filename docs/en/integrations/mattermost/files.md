# Attachments and links

Attach a document or image to the task message. The connector prepares the files before execution and gives the agent their paths.

For returned files, the workflow must tell the agent:

```text
Read .orpheus/mattermost/current-run.json.
Move each completed output file atomically into its outbox directory.
Then send the final answer.
```

The bot attaches files to the first part of the final answer. With no text it posts the files alone. With neither text nor files it skips the empty post. Failure notices still appear.

## Limits

| Limit | Default |
| --- | --- |
| Files per post (1 to 100) | 5 |
| Ordinary input file | 10 MiB |
| Input image | 20 MiB |
| Input batch | 100 MiB |
| Output files (1 to 100 subject to the Mattermost server limit) | 5 |
| Each output file | 30 MiB |

Configure these in the workflow's [`files`](../../reference/mattermost.md#workflow-files-max-per-post) mapping. The input batch limit cannot exceed 100 MiB.

## Context and clarifications

The connector expands links to posts on the same Mattermost server. It includes the linked post even deep in another thread. A link within the current thread does not repeat the conversation. The connector restores a linked file from Mattermost if the sandbox copy is missing or changed. Defaults are up to 5 links and 20 posts. Configure [`link_expansion.enabled`](../../reference/mattermost.md#workflow-link-expansion-enabled), [`max_links`](../../reference/mattermost.md#workflow-link-expansion-max-links) and [`max_posts`](../../reference/mattermost.md#workflow-link-expansion-max-posts).

To deliver files to a [running agent](conversation.md), give the connector an [`AGENTBOX_API_KEY`](../../reference/mattermost.md#env-agentbox-api-key). Each run accepts up to 32 batches with files. Without a key or after reaching the limit, the entire batch, including text, waits for the next run. Later messages in the thread wait behind it. Text-only clarifications need no key.

## If a file is missing {#delivery}

Open the [run details](../../web/sessions.md). Check [`before_run`](../../configuration/hooks.md#hook-before-run) for inputs and [`after_run`](../../configuration/hooks.md#hook-after-run) for outputs. Look for the failure stage and cause in the hook output. For example, `stage=bot_verification; HTTPError: HTTP 401` points to the [file service](connect.md) token. For clarification uploads during a run, search the connector logs by run ID.

If only some files were attached, the bot can deliver the rest in a separate post without repeating the answer. If recovery fails, the bot sends the available text and a failure notice.
