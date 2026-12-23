# Session and run states

| Run state | Meaning | Integration action |
| --- | --- | --- |
| `accepted` | Task accepted | Store identifiers and wait |
| `starting` | Environment preparation | Observe preparation and hooks |
| `running` | Agent executing | Clarifications can be sent |
| `cancelling` | Cancellation in progress | Wait for cancellation to finish |
| `finalizing` | Finalization and hooks | Wait for delivery outcome |
| `completed` | Run succeeded | Read the result |
| `failed` | Run failed | Inspect [`error`](api/get-run.md), phase and hooks |
| `cancelled` | Run cancelled | Check actions already performed |

[`active_run_id`](api/get-session.md) identifies unfinished work. [`last_run_id`](api/get-session.md) identifies the latest run. Check the specific run before publishing its result. Final text can appear before [`after_run`](../configuration/hooks.md#hook-after-run) finishes.

Sandbox state is separate: `not_created`, `provisioning`, `ready`, `pausing`, `paused`, `resuming`, `deleting`, `deleted`, `unavailable`. A retained sandbox ID does not guarantee accessibility.

Errors contain [`code`](api/schema-error.md), [`message`](api/schema-error.md), [`phase`](api/get-run.md) and [`details`](api/schema-error.md). Error phases are `preparation`, `execution`, `finalization` and `recovery`. Execution [`phase`](api/get-run.md) can identify [`after_create`](../configuration/hooks.md#hook-after-create), [`before_run`](../configuration/hooks.md#hook-before-run), `agent` or [`after_run`](../configuration/hooks.md#hook-after-run).

With [`allow_multiple_runs: false`](api/create-session.md), the sandbox is deleted after its only run completes, fails or is cancelled. Session history remains available. With `true`, Orpheus normally pauses the sandbox, and the session can accept another run when context and budget remain available. If context is lost, create a new session with the necessary history from your system.

If initial provisioning is cancelled or times out, Orpheus deletes the sandbox it finds, even for a reusable session. Cleanup can finish after the run ends. A sandbox that appears after the [final empty search](../configuration/limits.md) may remain unclaimed in AgentBox. The [sandbox state](api/get-session.md) remains `unavailable`. Session history stays readable. See [troubleshooting](../operations/troubleshooting.md).

Forced cancellation or an [after_run timeout](../configuration/hooks.md#hook-after-run) can trigger deletion of an unresponsive sandbox. You cannot continue the session when the sandbox state is `deleting` or `deleted`.

Paused reusable sandboxes expire under the [retention policy](../configuration/sandbox-retention.md), by default after 14 days since the latest run finished. Deletion preserves the run result. Check the sandbox state before choosing a continuation target and still handle `409 session_unavailable`: it can change before the request.
