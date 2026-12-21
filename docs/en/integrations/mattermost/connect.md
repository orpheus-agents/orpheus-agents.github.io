# Connect a bot

The connector maps Mattermost threads to Orpheus sessions and returns messages and files to the original thread.

## Create the bot

1. Enable bot account creation in Mattermost integration settings.
2. Open Integrations → Bot Accounts and create a bot with a recognizable username, such as `orpheus`.
3. Save the generated token in [`.env`](../../getting-started/launch.md#fill-in-the-settings) as `MATTERMOST_BOT_TOKEN`.
4. Set the Mattermost address and token variable name in the workflow.
5. Add the bot to the relevant team and channels. For private channels, first configure and load a [matching workflow](channels.md#private-channels).

```yaml
mattermost:
  base_url: https://chat.example.com
  token_env: MATTERMOST_BOT_TOKEN
```

Supply the bot token to the connector for direct access to Mattermost. For file transfers, configure a [service](../../configuration/secrets.md#services) for the same bot and server. The quick start uses `mattermost`. File hooks check the bot ID even on runs without attachments.

In [Settings → Services](../../configuration/secrets.md#services), map `MATTERMOST_URL` to the endpoint. Assign the bot token to `MATTERMOST_BOT_TOKEN`. Choose direct delivery or [broker delivery](../../configuration/secrets.md#broker) with Bearer authentication.

Create a separate service per bot and select its code in [`files.service`](../../reference/mattermost.md#workflow-files-service). Keep both client ENV names the same for every bot.

Anyone who can edit a [Space schedule](../../space/schedules.md#environment) can select the service. This grants the agent the bot’s read and post permissions regardless of the Mattermost workflow settings.

The connector discovers the bot ID and username from its token. Workflows sharing a bot must use the same token variable name. Different bots can have independent workflow sets.

Check with `docker compose run --rm --no-deps mattermost validate`, then start the connector and request [`/readyz`](../../operations/monitoring.md). Validation checks local configuration. Startup checks server connectivity and credentials.

[Mattermost bot accounts](https://developers.mattermost.com/integrate/reference/bot-accounts/) · [Quick start](../../getting-started/mattermost.md)
