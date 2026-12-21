# Create a service

```http
POST /api/v1/services
```

The service code is immutable. Browser writes require the configured Origin and X-Orpheus-CSRF header set to 1. The credentials map returns role-to-environment assignments. Only secrets are write-only.

**operationId:** `create_service`

## Authentication

HTTPBearer / BrowserSession

See [browser access](../../operations/sso.md). Session mutations require a Bearer key.

[Credential fields and secret values](../../configuration/secrets.md#credential-fields)

## Request body

`application/json`: [CreateService](schema-createservice.md)

```json
{
  "$ref": "#/components/schemas/CreateService"
}
```

## Responses

| Code | Description | Content |
| --- | --- | --- |
| 201 | Registered service | `application/json`: [ServiceDetails](schema-servicedetails.md) |
| default | Invalid input (422), unauthorized (401), forbidden browser origin (403), missing record (404), duplicate (409), or unavailable provider/storage (503). | `application/json`: [ErrorResponse](schema-errorresponse.md) |

[HTTP API](index.md)
