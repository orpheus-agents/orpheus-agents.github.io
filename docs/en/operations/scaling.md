# Performance and concurrency

Start with limits matching available model and AgentBox quotas. More workers do not increase external service quotas.

| Setting | Scope |
| --- | --- |
| [`MAX_CONCURRENT_SESSIONS`](../reference/environment.md#env-max-concurrent-sessions) | Orpheus execution capacity |
| [`max_concurrent_runs`](../reference/mattermost.md#workflow-max-concurrent-runs) | Concurrent runs per Mattermost workflow |
| [`max_concurrent_runs`](../reference/telegram.md#workflow-max-concurrent-runs) | Concurrent runs per Telegram workflow |
| [`MAX_PARALLEL_THREADS`](../reference/mattermost.md#env-max-parallel-threads) | Connector thread-processing concurrency |
| `MAX_CONCURRENT_REVIEWS` | Concurrent reviews, set separately for [GitLab](../reference/gitlab-review.md#env-max-concurrent-reviews) and [GitHub](../reference/github-review.md#process) |
| [`message_batch_window`](../reference/mattermost.md#workflow-message-batch-window) | Group nearby messages before starting |

One session executes one run at a time. Independent sessions can run concurrently.

Multiple API and worker instances must share the database, credential-store configuration, allowlist and encryption key. Settings that affect admission must match. Do not configure different capacity limits across one installation.

Run one Mattermost connector per source: server and bot identity. Independent sources can use separate processes. Increasing replicas for the same source is not a scaling method.

For [Telegram](../integrations/telegram/operations.md), assign each bot to a single process and give each process a dedicated database. During upgrades wait for the old instance to stop.

Run one [GitLab connector](../integrations/gitlab/operations.md) per GitLab installation and bot, and one [GitHub connector](../integrations/github/connect.md) per Orpheus installation and reviewer identity. Adjust concurrency to process more reviews.

When latency grows, inspect active work, account quotas, sandbox preparation errors and company API response times. [Mattermost recovery](../integrations/mattermost/reload.md#recovery) uses bounded history windows and gives live events priority over archive recovery.
