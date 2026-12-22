# Messages, tools and hooks

History explains where an answer came from and which stage failed.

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

[Select a run](sessions.md) · [History and events via API](../integrations/custom/results.md#history) · [Troubleshooting](../operations/troubleshooting.md)
