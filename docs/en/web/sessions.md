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

Session and run cards show the selected [service codes](../configuration/secrets.md#services). A linked code opens the record selected at admission. Codes without a surviving database link appear as text. Open a run to see which ENV names Orpheus passed to the agent process and each hook. An empty list means Orpheus passed no variables. “No data” means there is no confirmed record for the process.

## Broker requests {#broker}

Expand **Broker requests** below the conversation to see the first 50 requests for the selected run. Direct calls to services do not appear here.

Select **Show more** below the list to see the next requests. Once you load the full list, new requests appear automatically at the bottom. While the list is open, late requests can appear between rows even after the run ends.

When available, the path and query parameters appear next to the HTTP method. Hover over a truncated target or expand the row to read it in full. If the row says **Address hidden**, expanding it will not reveal the target. The expanded row also shows the phase and request ID for log lookup. Recognized secrets are masked. Other query values such as search terms may contain personal data.

Browser search covers only rendered rows. To filter requests across all pages, select a service or enter its UUID. **Errors only** shows broker refusals, transfer failures and service responses with status 400 or above.

[Configure the broker](../configuration/secrets.md#broker) · [API reference](../reference/api/list-broker-requests.md)
