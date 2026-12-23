# Incoming files

Send a document, photo, audio or video. In a group, [check Privacy Mode](workflow.md#privacy) first so the bot receives mentions. Include the bot mention and task in the caption, for example “@YourBot, compare the figures in these screenshots”. The connector groups files from one album. Attach or forward the file itself. A reply quote only describes the attachment.

Audio and video arrive as files without transcription. Provide analysis tools in the [template](../../configuration/templates.md). Voice messages and video notes do not start a run. Answers arrive as text. To share a generated file, give the agent a publishing tool and ask for a link.

To test the [bot service](connect.md#bot) and sandbox proxy, wait for the current run to finish. Start a new run by sending a small text file with the caption “Quote the first line”. A reply to a text message alone does not test file downloads.

## Check the limits {#limits}

| [Setting](../../reference/telegram.md#files) | Default |
| --- | --- |
| `files.max_file_bytes` | 10 MiB per ordinary file |
| `files.max_image_bytes` | 20 MiB per photo or document with an `image/*` type |
| `files.max_batch_bytes` | 100 MiB per batch |

The [Telegram Bot API](https://core.telegram.org/bots/api#getfile) also limits downloads to 20 MiB per file. If an attachment is unavailable, ask the agent to explain why. Include this rule in the [instructions](../../configuration/instructions.md).

```text
Read the JSON result for each attachment. Use its path to open the file.
If skipped, explain the reason. Never use the original file name as a path.
```

## Send a file during a run {#follow-up}

At startup the sandbox downloads files through the [Telegram service](connect.md#bot). By default a request with a file sent during a run waits for the next run. For import into an active run, set [`AGENTBOX_API_KEY`](../../reference/telegram.md#env-agentbox-api-key) in the connector’s `.env`. In Kubernetes [replace the Secret and restart the pod](kubernetes.md#secret). In Compose uncomment the key in [`compose.yaml`](connect.md#compose) and [recreate the container](operations.md#reload). Connecting may extend sandbox lifetime or resume a sandbox if the agent has just finished.
