# List broker requests for a run

```http
GET /api/v1/sessions/{sid}/runs/{rid}/broker-requests
```

List broker requests for a run in request ID order. A cursor continues from the last returned ID. Concurrent writes can commit out of order. Refresh loaded pages from the beginning to include late entries.

**operationId:** `list_broker_requests`

## Authentication

HTTPBearer / BrowserSession

See [browser access](../../operations/sso.md). Session mutations require a Bearer key.

## Parameters

| Name | In | Required | Type | Description and constraints |
| --- | --- | --- | --- | --- |
| `sid` | path | Yes | string |  format: <code>"uuid"</code> |
| `rid` | path | Yes | string |  format: <code>"uuid"</code> |
| `limit` | query | No | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>100</code> |
| `order` | query | No | string | Order by request ID. Keep the order and filters unchanged when passing a cursor. enum: <code>["asc","desc"]</code><br>default: <code>"desc"</code> |
| `cursor` | query | No | string |   |
| `service_id` | query | No | string |  format: <code>"uuid"</code> |
| `errors_only` | query | No | boolean |  default: <code>false</code> |

Pass the previous response’s `next_cursor` as `cursor` until `next_cursor` is `null`. If you change the session, run, order or filters, start without a cursor to avoid `400 invalid_cursor`.

## Responses

| Code | Description | Content |
| --- | --- | --- |
| 200 | Successful Response | `application/json`: [BrokerRequestPage](schema-brokerrequestpage.md) |
| 400 | Bad Request | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 401 | Unauthorized | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 404 | Not Found | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 409 | Conflict | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 413 | Content Too Large | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 415 | Unsupported Media Type | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Unprocessable Content | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Service Unavailable | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
