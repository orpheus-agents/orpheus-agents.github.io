# Incoming files

Send a document, photo, audio or video. In a group, [check Privacy Mode](workflow.md#privacy) first so the bot receives mentions. Include the bot mention and task in the caption, for example “@YourBot, compare the figures in these screenshots”. The connector groups files from one album. Attach or forward the file itself. A reply quote only describes an ordinary file.

Audio and video arrive as files without transcription. Provide analysis tools in the [template](../../configuration/templates.md). You can enable [voice messages](#voice). Video notes do not start a run. Answers arrive as text. To share a generated file, give the agent a publishing tool and ask for a link.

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

At startup the sandbox downloads files through the [Telegram service](connect.md#bot). By default a request with a file sent during a run waits for the next run. For import into an active run, set [`AGENTBOX_API_KEY`](../../reference/telegram.md#env-agentbox-api-key) in the connector’s `.env`. In Kubernetes [replace the Secret and restart the pod](kubernetes.md#secret). In Compose uncomment the key in [`compose.yaml`](connect.md#compose). Connecting may extend sandbox lifetime or resume a sandbox if the agent has just finished.

## Voice messages {#voice}

Set [`TRANSCRIPTION_API_KEY`](../../reference/telegram.md#env-transcription-api-key) in the connector environment. If OpenAI requires a proxy, add [`TRANSCRIPTION_PROXY_URL`](../../reference/telegram.md#env-transcription-proxy-url). The Telegram proxy applies only to the Bot API. In Compose, fill in [`.env`](connect.md#compose) and [recreate the container](operations.md#reload). In Kubernetes, [update the Secret](kubernetes.md#secret).

By default, OpenAI receives the recording and API key. If you change the [base URL](../../reference/telegram.md#env-transcription-base-url), the configured provider receives both.

Choose a [transcription mode](../../reference/telegram.md#voice) in the workflow YAML. It defaults to disabled. Choose `addressed` for private chats. In a group or topic, the sender must have permission to invoke the agent. They can reply to the bot by voice or address it in the caption.

An authorized user can reply to someone else's recording in the same topic with text such as “Orpheus, list the tasks”. The speaker does not need permission to invoke the agent. With [mentions optional](../../reference/telegram.md#workflow-start-on-mention), a plain text reply suffices.

The connector checks the original message and earlier replies for a saved transcript in this conversation. It uploads the recording only if no transcript is available. If the full transcript exceeds the [context budget](../../reference/telegram.md#workflow-initial-context-token-budget), the connector rejects the request.

To call the bot by name in a recording, [check Privacy Mode](workflow.md#privacy). Update the existing [user IDs](../../reference/telegram.md#workflow-allowed-user-ids) and [bot names](../../reference/telegram.md#workflow-trigger-names) on the group route. Add the `voice` block. Define each key only once.

```yaml
allowed_user_ids: [123456789, 987654321]
trigger_names: [Orpheus]
voice:
  mode: allowed
  max_duration: 10m
  show_transcription: false
```

In Compose, [validate the settings and recreate the container](operations.md#reload). In Kubernetes, make sure the Secret contains the key, then [apply the workflow and wait for rollout](kubernetes.md#start).

In `allowed` mode the connector sends every voice message from people on the nonempty [access list](../../reference/telegram.md#workflow-allowed-user-ids) to the provider. “We release on Friday” stays in the discussion. When someone asks “Orpheus, when is the release?”, the agent receives the statement within the context budget. Type commands and profile tags as text.

In `all` mode the connector sends recordings from anyone who can post as themselves in the group or topic to the provider, even if they have not joined the group. List users explicitly to restrict who can start a run. An empty list lets all human senders in the group start runs. Tell participants which recordings go to the provider.

The connector accepts Ogg/Opus, MP3 and M4A within the [file limit](../../reference/telegram.md#workflow-files-max-file-bytes) and 20 MiB. History retains the text.

On shutdown, the connector stops downloads and new transcription attempts. It allows five seconds for an in-flight provider request to finish and the transcript to be saved. If the transcript was not saved, processing resumes on restart. The provider may charge again if it already received the recording.

If you enable [transcript display](../../reference/telegram.md#workflow-voice-show-transcription), everyone in the chat can read it. Background discussion, forwards and quoted recordings stay unpublished.
