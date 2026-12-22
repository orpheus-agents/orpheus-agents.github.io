# Analytics

Open the Orpheus web interface. The [quick start](../getting-started/requirements.md#choose) uses `http://localhost:8085`. The top navigation has three sections.

- **Analytics** shows workload, run outcomes and token usage.
- [**Sessions**](sessions.md) lets you find a task and inspect the agent’s actions.
- In [**Settings**](settings.md), administrators manage accounts, profiles, templates and services.

Choose the language, time zone and theme in the page header. The browser remembers your choices. The time zone sets day boundaries on the chart and the times shown in run details.

## Compare processes

Select a period in **Analytics**. Group runs by hour or day for the last 24 hours, 7 days or 30 days. The chart uses daily totals for the last 3 months, 6 months or year.

[Namespace](../reference/api/get-analytics-overview.md) breakdowns help compare processes such as Mattermost, [Telegram](../integrations/telegram/connect.md#start) and helpdesk work. Click a namespace to filter the page.

## Read the metrics

- The report includes runs accepted during the period. Their status and token counts also reflect work after the period ended.
- Current active sessions show load now, independently of the date range.
- Total run time adds durations across runs. Parallel work can exceed the period's wall-clock duration.
- Input tokens include cached tokens. Output tokens include reasoning tokens. Add only input and output to calculate the total.

[Start tasks](../integrations/custom/overview.md) · [Analytics API](../reference/api/get-analytics-overview.md)
