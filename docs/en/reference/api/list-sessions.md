# List Sessions

```http
GET /api/v1/sessions
```

List Sessions

**operationId:** `list_sessions`

## Authentication

HTTPBearer / BrowserSession

See [browser access](../../operations/sso.md). Session mutations require a Bearer key.

## Parameters

| Name | In | Required | Type | Description and constraints |
| --- | --- | --- | --- | --- |
| `exclude` | query | No | array&lt;[SessionExclude](schema-sessionexclude.md)&gt; | Comma-separated fields to omit from each item. Omit the parameter for full sessions. Exclusions do not affect filtering, sort order or cursors. minItems: <code>1</code><br>maxItems: <code>3</code><br>uniqueItems: <code>true</code> |
| `activity` | query | No | string | Whether the latest run is unfinished; combined with status using AND. enum: <code>["all","active","inactive"]</code><br>default: <code>"all"</code> |
| `sort` | query | No | string | Timestamp used for order and cursor position. enum: <code>["created_at","last_run_created_at"]</code><br>default: <code>"created_at"</code> |
| `last_run_created_from` | query | No | string | Inclusive lower bound for the latest run creation time; requires last_run_created_to. format: <code>"date-time"</code> |
| `last_run_created_to` | query | No | string | Exclusive upper bound for the latest run creation time; requires last_run_created_from. Range at most 31 days. format: <code>"date-time"</code> |
| `namespace` | query | No | string | Exact match; 1–128 UTF-8 bytes, no NUL or whitespace-only value. minLength: <code>1</code><br>maxLength: <code>128</code> |
| `namespace_contains` | query | No | string | Literal case-insensitive substring, combined with namespace using AND. 1–128 UTF-8 bytes, no NUL or whitespace-only value. minLength: <code>1</code><br>maxLength: <code>128</code> |
| `profile` | query | No | string | Exact case-sensitive match on the stored session profile name. minLength: <code>1</code> |
| `model` | query | No | string | Exact case-sensitive match on the stored session model. minLength: <code>1</code> |
| `model_contains` | query | No | string | Literal case-insensitive substring of the stored session model, combined with model using AND. minLength: <code>1</code> |
| `external_key` | query | No | string | Exact match; 1–512 UTF-8 bytes, no NUL or whitespace-only value. minLength: <code>1</code><br>maxLength: <code>512</code> |
| `status` | query | No | [RunStatus](schema-runstatus.md) |   |
| `order` | query | No | string |  enum: <code>["asc","desc"]</code><br>default: <code>"asc"</code> |
| `limit` | query | No | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>200</code> |
| `cursor` | query | No | string / null |   |

## Request a smaller response

```http
GET /api/v1/sessions?activity=inactive&exclude=configuration.agent.instructions,configuration.hooks,final_message
```

This list of past sessions omits agent instructions, hooks and final messages. If [`next_cursor`](schema-sessionpage.md) is not `null`, pass its value as `cursor` in the next request. Keep the original filters (here, `activity=inactive`) and sort order. Repeat `exclude` for the same fields or change it to select different fields.

Excluding [`final_message`](schema-sessionlistitem.md) removes the key. If you keep it and the latest run has no final message, the API returns `"final_message": null`. [Get a single session](get-session.md) to read all fields.

Send `exclude` once. An empty value, an unknown field, a duplicate field or a repeated parameter returns `422 validation_error`.

## Responses

| Code | Description | Content |
| --- | --- | --- |
| 200 | Successful Response | `application/json`: [SessionPage](schema-sessionpage.md) |
| 400 | Bad Request | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 401 | Unauthorized | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 404 | Not Found | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 409 | Conflict | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 413 | Content Too Large | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 415 | Unsupported Media Type | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Unprocessable Content | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Service Unavailable | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
