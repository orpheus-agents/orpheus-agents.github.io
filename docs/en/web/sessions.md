# Sessions
In **Sessions**, choose **Current** for unfinished runs or **Past** for finished ones. Sessions with the newest runs appear first. Status and period refer to the latest run. For past sessions, you can specify up to 31 days by the creation time of that run.

[Filters](../reference/api/list-sessions.md) apply together. Enter part of a namespace or model name in any case, select a profile or supply an exact external key. For example, to find [Space](../space/overview.md) sessions whose latest run failed in the last week, choose **Past**, enter `schedule` under Namespace, select the failed status and choose the last 7 days.

Open a session and select a run by number. [**Conversation**](#conversation) shows messages and tool calls. [**Broker**](#broker) shows requests to services. The same tab stays open when you switch runs. To share a specific run, click its number and copy the page URL. Your colleague needs web access.

## Configuration and sandbox {#configuration}

Under **Configuration**, check the session mode, profile, model, [token budget and run timeout](../configuration/limits.md). Select **View configuration** to see the [session settings](../reference/api/schema-configuration.md) as JSON.

**Sandbox** shows the state, template, sandbox ID and workspace. If the agent used an unexpected model or lacked a tool, compare the profile and template with the [current settings](settings.md). Editing a profile leaves existing sessions unchanged.

## Services

Session and run cards show the selected [service codes](../configuration/secrets.md#services). A linked code opens the record selected at admission. A selection without a recorded UUID or with a deleted service appears as a plain code. Recreating the same code does not restore the link. Open the [run details](../reference/api/schema-run.md) to see which ENV names Orpheus passed to the agent process and each hook. An empty list means Orpheus passed no variables. “No data” means there is no confirmed record for the process.

## Conversation {#conversation}

Use the run history to trace an answer or locate a failed step.

| Item | Inspect |
| --- | --- |
| User message | Task text and supplied context |
| Agent message | Progress explanation or final answer |
| Tool call | Arguments, command, result and exit code |
| Hook | Data preparation or result publication |
| **Context compacted** | The agent shortened its working context. Saved history remains available. The time shows when Orpheus [recorded the compaction](../reference/api/schema-compaction.md) |

Tool inputs appear before the call completes. Expand the output separately. Large messages and results may need expansion. Truncated output is marked explicitly.

If the agent produced an answer but delivery failed, inspect [`after_run`](../configuration/hooks.md#hook-after-run). If the agent never started, inspect workspace preparation and [`before_run`](../configuration/hooks.md#hook-before-run).

On the **Conversation** tab, select **Load next messages** to continue reading. If earlier entries have scrolled out of the displayed window, refresh the history on this tab to return to the start of the run. Markdown images appear as links to avoid automatic requests to external servers.

[History and events via API](../integrations/custom/results.md#history) · [Troubleshooting](../operations/troubleshooting.md)

## Broker requests {#broker}

The **Broker** tab shows the first 50 requests for the selected run. Direct calls to services do not appear here.

Select **Show more** below the list to see the next requests. Once you load the full list, new requests appear automatically at the bottom. While the list is open, late requests can appear between rows even after the run ends.

When available, the path and query parameters appear next to the HTTP method. Hover over a truncated target or expand the row to read it in full. If the row says **Address hidden**, expanding it will not reveal the target. The expanded row also shows the phase and request ID for log lookup. Recognized secrets are masked. Other query values such as search terms may contain personal data.

Browser search covers only rendered rows. To filter requests across all pages, select a service or enter its UUID. **Errors only** shows broker refusals, transfer failures and service responses with status 400 or above.

[Configure the broker](../configuration/secrets.md#broker) · [Diagnose requests](../operations/troubleshooting.md#broker) · [API reference](../reference/api/list-broker-requests.md)
