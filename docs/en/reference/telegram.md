# Telegram configuration

[Connect a bot](../integrations/telegram/connect.md) · [Compose example](https://github.com/orpheus-agents/orpheus-agents.github.io/tree/main/examples/telegram) · [Source code](https://github.com/orpheus-agents/orpheus-telegram)

## Process environment {#environment}

In the [Kubernetes example](../integrations/telegram/kubernetes.md#prepare), `telegram.yaml` sets the core URL and workflow directory. The `orpheus-telegram` Secret supplies credentials and language.

Pass variables to the process. With Compose, map them in the container’s `environment`. The executable does not read `.env` itself.

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="env-database-url"></span>`DATABASE_URL` | Required | Dedicated PostgreSQL database per process. Grant the database owner `USAGE` and `CREATE` on the migration schema |
| <span id="env-orpheus-base-url"></span>`ORPHEUS_BASE_URL` | Required | Orpheus API URL reachable by the connector |
| <span id="env-orpheus-api-key"></span>`ORPHEUS_API_KEY` | Required | Orpheus [API key](environment.md#env-public-api-keys) |
| <span id="env-telegram-bot-token"></span>`TELEGRAM_BOT_TOKEN` | Required | Bot token in the example. `telegram.token_env` selects the variable name |
| <span id="env-workflows-dir"></span>`WORKFLOWS_DIR` | `workflows` | Directory of Markdown files, scanned without recursion. At least one workflow is required |
| <span id="env-telegram-language"></span>`TELEGRAM_LANGUAGE` | `en` | `en` or `ru` for connector messages across all bots. Instructions control the agent’s language |
| <span id="env-telegram-proxy-url"></span>`TELEGRAM_PROXY_URL` | — | HTTP, HTTPS or SOCKS5 for all bots. Set the sandbox proxy separately in the [service](../integrations/telegram/connect.md#bot) |
| <span id="env-transcription-api-key"></span>`TRANSCRIPTION_API_KEY` | — | Transcription API key. Required if any workflow enables transcription |
| <span id="env-transcription-model"></span>`TRANSCRIPTION_MODEL` | `gpt-transcribe` | Speech recognition model |
| <span id="env-transcription-base-url"></span>`TRANSCRIPTION_BASE_URL` | `https://api.openai.com/v1` | HTTPS API base URL |
| <span id="env-transcription-proxy-url"></span>`TRANSCRIPTION_PROXY_URL` | — | Dedicated HTTP, HTTPS, SOCKS5 or SOCKS5H proxy for transcription |
| <span id="env-agentbox-api-key"></span>`AGENTBOX_API_KEY` | — | Key for [file import during a run](../integrations/telegram/files.md#follow-up) |
| <span id="env-agentbox-api-url"></span>`AGENTBOX_API_URL` | — | Custom AgentBox SDK endpoint |
| <span id="env-max-request-bytes"></span>`MAX_REQUEST_BYTES` | `1048576` | Bytes per Orpheus request, from 16,384 to 1,048,576 |
| <span id="env-listen-addr"></span>`LISTEN_ADDR` | `:8080` | [Probe and metrics](../integrations/telegram/operations.md#probes) address |
| <span id="env-log-level"></span>`LOG_LEVEL` | `info` | `debug` shows why messages were skipped |

## Workflow {#workflow}

Use YAML and nonempty instructions after the delimiter in a [workflow file](../integrations/telegram/workflow.md). Unknown or duplicate fields, null values and duplicate IDs fail validation.

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="workflow-id"></span>`id` | Required | Unique workflow ID |
| <span id="workflow-revision"></span>`revision` | Required | Quoted revision string such as `"1"` |
| <span id="workflow-telegram-token-env"></span>`telegram.token_env` | Required | Token variable name |
| <span id="workflow-telegram-bot-id"></span>`telegram.bot_id` | — | Expected positive bot ID. A mismatch prevents startup |
| <span id="workflow-profile"></span>`profile` | Required | Default [profile](../configuration/profiles.md) |
| <span id="workflow-sandbox-template"></span>`sandbox_template` | Required | Default [template](../configuration/templates.md) |
| <span id="workflow-profile-by-tag"></span>`profile_by_tag` | `{}` | [Profile and template selection](../integrations/telegram/conversation.md#tags) on first request |
| <span id="workflow-services"></span>`services` | `[]` | [Agent service](../configuration/secrets.md#services) codes. Include the [`files.service`](../integrations/telegram/connect.md#bot) code to grant the agent all the bot's permissions |
| <span id="workflow-env-from"></span>`env_from` | `[]` | Worker variables selected for the agent |

## Routes and triggers {#routes}

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="workflow-direct-messages"></span>`direct_messages` | `false` | Private chats for listed users |
| <span id="workflow-allowed-user-ids"></span>`allowed_user_ids` | `[]` | Numeric user IDs. An empty list denies private access and allows all human senders in [routed groups](../integrations/telegram/workflow.md#access) |
| <span id="workflow-allowed-chat-ids"></span>`allowed_chat_ids` | `[]` | Group IDs, including topics without their own route |
| <span id="workflow-allowed-topics"></span>`allowed_topics` | `[]` | Pairs of `chat_id` and `topic_id` [taking precedence over groups](../integrations/telegram/workflow.md#topics) |
| <span id="workflow-trigger-bot-ids"></span>`trigger_bot_ids` | `[]` | Bots allowed to invoke the agent and provide context |
| <span id="workflow-context-bot-ids"></span>`context_bot_ids` | `[]` | Bots allowed only for context |
| <span id="workflow-start-on-mention"></span>`start_on_mention` | `true` | Require an address or reply in groups. `false` accepts every supported message from an authorized sender |
| <span id="workflow-trigger-names"></span>`trigger_names` | `[]` | Case-insensitive names at the start of the first line |
| <span id="workflow-trigger-name-regex"></span>`trigger_name_regex` | `""` | Go regular expression for a name. Must not match empty text |
| <span id="workflow-request-reactions"></span>`request_reactions` | `false` | Try to react with 👀 when a new run is accepted |
| <span id="workflow-send-commentary-messages"></span>`send_commentary_messages` | `true` | Send progress comments silently |

## Runs and context {#limits}

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="workflow-draining"></span>`draining` | `false` | Pause new runs and follow-ups |
| <span id="workflow-message-batch-window"></span>`message_batch_window` | `0s` | Batch window from the first request. `0s` processes requests individually |
| <span id="workflow-max-concurrent-runs"></span>`max_concurrent_runs` | `10` | Concurrent runs per workflow |
| <span id="workflow-run-timeout-seconds"></span>`run_timeout_seconds` | `3600` | Agent timeout in seconds |
| <span id="workflow-hook-timeout-seconds"></span>`hook_timeout_seconds` | `120` | File preparation timeout in seconds |
| <span id="workflow-max-session-tokens"></span>`max_session_tokens` | `100000000` | Session token budget |
| <span id="workflow-initial-context-token-budget"></span>`initial_context_token_budget` | `100000` | Approximate context budget, minimum 64 tokens. Recovery keeps up to 256 recent entries within budget plus pending work |

## Attachments {#files}

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="workflow-files-service"></span>`files.service` | `telegram` | [Bot service](../integrations/telegram/connect.md#bot) code for every run |
| <span id="workflow-files-max-file-bytes"></span>`files.max_file_bytes` | `10485760` | Bytes per ordinary file |
| <span id="workflow-files-max-image-bytes"></span>`files.max_image_bytes` | `20971520` | Bytes per image |
| <span id="workflow-files-max-batch-bytes"></span>`files.max_batch_bytes` | `104857600` | Bytes per batch of attachments, maximum 100 MiB |

## Voice messages {#voice}

[Set up transcription](../integrations/telegram/files.md#voice)

| Field | Default | Purpose |
| --- | --- | --- |
| <span id="workflow-voice-mode"></span>`voice.mode` | `disabled` | `addressed` for authorized direct requests. `allowed` for recordings from listed users. This mode requires a nonempty [access list](#workflow-allowed-user-ids) in groups and topics. `all` for anyone who can post as themselves in the group or topic, including nonmembers |
| <span id="workflow-voice-max-duration"></span>`voice.max_duration` | `10m` | Maximum recording length. Use a positive duration such as `90s` |
| <span id="workflow-voice-show-transcription"></span>`voice.show_transcription` | `false` | Quietly reply to a voice request with an expandable transcript |
