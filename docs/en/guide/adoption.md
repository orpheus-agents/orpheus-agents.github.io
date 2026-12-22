# Planning a deployment

A pilot needs an administrator, a process owner and access to the services used by the agent.

| Component | Purpose | Managed by |
| --- | --- | --- |
| Orpheus, PostgreSQL and web interface | Run tasks, keep history and inspect results | Your team |
| [Mattermost connector](../integrations/mattermost/connect.md) | Chat with an agent | Your team |
| [Telegram connector](../integrations/telegram/connect.md) and a dedicated PostgreSQL database | Private chats, groups and topics | Your team |
| [GitLab](../integrations/gitlab/connect.md) or [GitHub](../integrations/github/connect.md) connector | Code review on request | Your team |
| [Space, its separate database and Space Web](../space/setup.md) | Employee recurring tasks, when scheduling is needed | Your team |
| AgentBox | Execute agents in sandboxes | Your AgentBox project |
| [Model access](../configuration/authentication.md) | Run agents with Codex or OpenCode | API key or account owner |
| Company tools | Access business data | Owners of those systems |

## Decisions to make

- Where to deploy the services and who operates them.
- Which data agents can read and which actions they can perform.
- Who reviews results before contacting customers or changing business data.
- How people enter the web interface. SSO controls admission. Admitted users share the same history.
- Which budget and concurrency limits suit the process.

Allow for infrastructure, sandbox execution and model usage costs. Orpheus token counters help analyze usage but are not a monetary bill.

[AgentBox pricing](https://docs.agentbox.ru/en/billing/) · [Quick start](../getting-started/requirements.md)
