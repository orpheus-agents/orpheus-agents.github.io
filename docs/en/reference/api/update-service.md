# Update service settings or credentials

```http
PATCH /api/v1/services/{id}
```

Maps replace previous assignments. Secrets update individual fields. Clear broker when switching to direct. Browser writes require Origin and X-Orpheus-CSRF.

**operationId:** `update_service`

## Authentication

HTTPBearer / BrowserSession

See [browser access](../../operations/sso.md). Session mutations require a Bearer key.

[Credential fields and secret values](../../configuration/secrets.md#credential-fields)

## Parameters

| Name | In | Required | Type | Description and constraints |
| --- | --- | --- | --- | --- |
| `id` | path | Yes | string |  format: <code>"uuid"</code> |

## Request body

`application/json`: [UpdateService](schema-updateservice.md)

```json
{
  "$ref": "#/components/schemas/UpdateService"
}
```

## Responses

| Code | Description | Content |
| --- | --- | --- |
| 200 | Updated service | `application/json`: [ServiceDetails](schema-servicedetails.md) |
| default | Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
