# Get a page of Orpheus services

```http
GET /api/v1/services
```

Ordered by code. Cursors are bound to the filters. Submit service codes in schedules.

**operationId:** `GetServices`

## Authentication

bearerAuth / browserSession / Public in anonymous mode

See [Space authentication](../../space/access.md) for access, browser writes and SAML callback rules.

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
| 200 | Success | `application/json`: [Services](schema-services.md) |
| default | Structured API error. 401 credentials, 403 CSRF or schedule_forbidden, 404 missing, 409 conflict, 422 validation, 503 unavailable. | `application/json`: [Problem](schema-problem.md) |

[HTTP API](index.md)
