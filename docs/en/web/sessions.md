# Sessions and runs

Use the session list to find a conversation or inspect unfinished work. Filter by activity, status, [namespace and external key](../reference/api/list-sessions.md). Sorting by latest run helps locate recently updated conversations.

Session details show profile, model, sandbox state, token usage and runs. Select a run to inspect its messages, tools and hooks.

## Investigate a problem

1. Find the `mattermost/assistant` or `helpdesk` namespace.
2. Open the session for the relevant thread or ticket.
3. Select the latest run.
4. Check its status and error phase.
5. Inspect the unsuccessful tool or hook.

Session status describes its work. After a run finishes, the conversation can continue if the session was created with [`allow_multiple_runs: true`](../reference/api/create-session.md) and the sandbox remains available. Paused sandboxes have a [retention period](../configuration/sandbox-retention.md).

Share the detail-page link with a colleague who has web access. History is shared among admitted users. The interface reconnects after interruptions. Check its connection indicator when assessing whether updates are current.

[States](../reference/states.md) · [History details](history.md)

## Services

Session and run cards show the selected [service codes](../configuration/secrets.md#services). Open a run to see which ENV names Orpheus passed to the agent process and each hook. An empty list means Orpheus passed no variables. “No data” means there is no confirmed record for the process.

## Broker requests {#broker}

In the selected run, expand **Broker requests** below the conversation. Select a service or enter its UUID to search across all pages. **Errors only** shows broker refusals, transfer failures and service responses with status 400 or above. Expand a row to see its target, phase and request ID for log lookup. Recognized secrets are masked. Other query values such as search terms may contain personal data.

The open panel keeps refreshing after the run ends because responses can arrive later. Choose **Show new requests** to add them to the list you are reading. Direct calls do not appear here. The [API](../reference/api/list-broker-requests.md) returns rows in descending ID order. Pass `next_cursor` as `cursor` with the same filters. [Configure the broker](../configuration/secrets.md#broker).
