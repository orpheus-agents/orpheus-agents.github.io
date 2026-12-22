# Sessions and runs

In **Sessions**, choose **Current** for unfinished runs or **Past** for finished ones. Sessions with the newest runs appear first. Status and period refer to the latest run. For past sessions, you can specify up to 31 days by the creation time of that run.

[Filters](../reference/api/list-sessions.md) apply together. Enter part of a namespace or model name in any case, select a profile or supply an exact external key. For example, to find [Space](../space/overview.md) sessions whose latest run failed in the last week, choose **Past**, enter `schedule` under Namespace, select the failed status and choose the last 7 days.

Open a session and select a run by number. [**Conversation**](history.md) shows messages and tool calls. [**Broker**](#broker) shows requests to services. The same tab stays open when you switch runs. To share a specific run, click its number and copy the page URL. Your colleague needs web access.

## Configuration and sandbox {#configuration}

Under **Configuration**, check the session mode, profile, model, [token budget and run timeout](../configuration/limits.md). Select **View configuration** to see the [session settings](../reference/api/schema-configuration.md) as JSON.

**Sandbox** shows the state, template, sandbox ID and workspace. If the agent used an unexpected model or lacked a tool, compare the profile and template with the [current settings](settings.md). Editing a profile leaves existing sessions unchanged.

## Services

Session and run cards show the selected [service codes](../configuration/secrets.md#services). A linked code opens the record selected at admission. File-only and deleted services appear as plain codes. Recreating the same code does not restore the link. Open the [run details](../reference/api/schema-run.md) to see which ENV names Orpheus passed to the agent process and each hook. An empty list means Orpheus passed no variables. “No data” means there is no confirmed record for the process.

## Broker requests {#broker}

The **Broker** tab shows the first 50 requests for the selected run. Direct calls to services do not appear here.

Select **Show more** below the list to see the next requests. Once you load the full list, new requests appear automatically at the bottom. While the list is open, late requests can appear between rows even after the run ends.

When available, the path and query parameters appear next to the HTTP method. Hover over a truncated target or expand the row to read it in full. If the row says **Address hidden**, expanding it will not reveal the target. The expanded row also shows the phase and request ID for log lookup. Recognized secrets are masked. Other query values such as search terms may contain personal data.

Browser search covers only rendered rows. To filter requests across all pages, select a service or enter its UUID. **Errors only** shows broker refusals, transfer failures and service responses with status 400 or above.

[Configure the broker](../configuration/secrets.md#broker) · [Diagnose requests](../operations/troubleshooting.md#broker) · [API reference](../reference/api/list-broker-requests.md)
