# Core concepts

| Term | Meaning | Example |
| --- | --- | --- |
| Agent | A task executor with a model, instructions and tools | Support assistant |
| Profile | Named model and authentication settings | `default`, `deep-analysis` |
| Workflow | Rules a connector uses to select agent settings and instructions | A channel assistant or a repository reviewer |
| [Service](../configuration/secrets.md#services) | Connection settings and credential delivery for an external system | Read access to GitHub |
| Session | Conversation context and working environment | Handling one ticket |
| Run | One assignment within a session | Prepare the initial reply |
| Clarification | New information for a running agent | Additional error details |
| Sandbox | Environment containing files and tools | Codex in AgentBox |
| Template | Prepared sandbox software | Codex, Python and a helpdesk CLI |
| Hook | Preparation or finalization script | Publish a reply file |
| Namespace | Integration or process label | `helpdesk` |
| Orpheus | Service that creates sessions and executes runs | Orpheus API and worker |
| [Space](../space/overview.md) | Separate service and web interface for recurring tasks | Morning reports |
| Space schedule | Prompt, repeat rule and agent settings | Report at 10:00 on weekdays |
| Occurrence | A scheduled or [manual](../space/schedules.md#manual-runs) execution recorded in history | Monday’s report |

A session allows one run by default. For conversations, set [`allow_multiple_runs: true`](../reference/api/create-session.md) at creation so subsequent runs retain context. Runs execute sequentially, and clarifications during execution work in either mode. Configuration is captured when a session is created. Editing a profile does not reconfigure an existing conversation.

Reusable sandbox context remains available until the paused sandbox is deleted after its [retention period](../configuration/sandbox-retention.md). Session history remains readable after deletion.

[Lifecycle and states](../reference/states.md) · [Continue a task](../integrations/custom/continuation.md)
