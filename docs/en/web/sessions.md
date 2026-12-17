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

In the selected run, expand **Broker requests** below the conversation. The list starts with the first 50 requests in ascending ID order. Select **Show more** below the list to load the next page. Direct calls do not appear here.

Once you load the last page, new requests appear automatically at the bottom. The open panel keeps refreshing even after the run ends. Late entries can appear between existing rows.

When available, the path and query parameters appear next to the HTTP method. Hover over a truncated target or expand the row to read it in full. If the row says **Address hidden**, expanding it will not reveal the target. The expanded row also shows the phase and request ID for log lookup. Recognized secrets are masked. Other query values such as search terms may contain personal data.

Browser search covers only rendered rows. To filter requests across all pages, select a service or enter its UUID. **Errors only** shows broker refusals, transfer failures and service responses with status 400 or above.

The [API](../reference/api/list-broker-requests.md) returns entries in descending ID order by default. To read from the beginning, set `order=asc`. For the next page, pass `next_cursor` as `cursor`. If you change the session, run, order or filters, request the first page without a cursor. To include late entries, refresh loaded pages from the beginning. [Configure the broker](../configuration/secrets.md#broker).
