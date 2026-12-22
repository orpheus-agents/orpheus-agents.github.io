# Read results and events

For a simple integration, periodically read the [run resource](../../reference/api/get-run.md). Terminal states are `completed`, `failed` and `cancelled`. The answer is in [`final_message.text`](../../reference/api/get-run.md) when a final message exists. Check status and errors as well. Having answer text alone does not establish success.

Use SSE for live updates:

```sh
curl -N "http://localhost:8000/api/v1/sessions/$SESSION_ID/events/stream" \
  -H "Authorization: Bearer $ORPHEUS_API_KEY"
```

## Recover after disconnects

1. Fetch [history](../../reference/api/get-history.md) and retain [`event_cursor`](../../reference/api/get-history.md).
2. Open the stream with that cursor as [`after`](../../reference/api/stream-events.md).
3. Store processed event IDs.
4. Reconnect with the last ID in [`Last-Event-ID`](../../reference/api/stream-events.md). This header takes precedence over [`after`](../../reference/api/stream-events.md).
5. If the cursor is invalid, fetch a new history snapshot.

## Assemble the conversation {#history}

Follow `next_cursor` through the [history pages](../../reference/api/schema-historypage.md) until it is `null`. To read one run, supply [`run_id`](../../reference/api/get-history.md). Updates are available over SSE and [HTTP](../../reference/api/get-events.md). The stream covers the entire session, so check the run ID in each event payload when displaying one run.

1. Handle [`message.updated`](../../reference/api/schema-messageevent.md), [`tool_call.updated`](../../reference/api/schema-toolcallevent.md) and [`compaction.updated`](../../reference/api/schema-compactionevent.md). The last event marks [context compaction](../../web/sessions.md#conversation).
2. Insert or replace the entry by `data.id`. If a snapshot page arrives later with an older version, keep the update. Use the event's own ID to resume the stream.
3. Sort entries by [`sort_key`](../../reference/api/schema-historysortkey.md) in ascending ASCII order. A position correction can change the key. For example, a compaction marker can move between messages.

SSE delivers updates promptly. Current-state checks and delivery tracking are needed independently of the connection. Use a separate HTTP client without a short request timeout for streaming.
