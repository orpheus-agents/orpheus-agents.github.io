# List configured services

```http
GET /api/v1/services
```

Returns a page ordered by service code. Cursors are bound to the filters. No provider or credential lookups are performed.

**operationId:** `get_services`

## Authentication

HTTPBearer / BrowserSession

See [browser access](../../operations/sso.md). Session mutations require a Bearer key.

## Parameters

| Name | In | Required | Type | Description and constraints |
| --- | --- | --- | --- | --- |
| `code` | query | No | array&lt;string&gt; | Match any of these exact codes. Repeat the parameter for multiple codes. Incompatible with search. minItems: <code>1</code><br>maxItems: <code>50</code><br>uniqueItems: <code>true</code><br>items.pattern: <code>^[a-z][a-z0-9_-]{0,63}$</code> |
| `search` | query | No | string | Literal substring of code, name or description using simple Unicode case folding. Straße matches STRAẞE but not STRASSE. Include at least one non-whitespace character. Non-ASCII search requires UTF-8 database and client encodings. Incompatible with code. minLength: <code>1</code> |
| `limit` | query | No | integer |  default: <code>50</code><br>minimum: <code>1</code><br>maximum: <code>200</code> |
| `cursor` | query | No | string |  minLength: <code>1</code><br>maxLength: <code>8192</code> |

## Responses

| Code | Description | Content |
| --- | --- | --- |
| 200 | One page with null cursors at the respective boundaries. | `application/json`: [Services](schema-services.md) |
| 401 | Unauthorized | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 422 | Invalid query parameters or cursor | `application/json`: [ErrorResponse](schema-errorresponse.md) |
| 503 | Authentication or service catalog storage temporarily unavailable | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
