# HTTP API conventions

Supply a service key through `Authorization: Bearer …`. In examples, `ORPHEUS_URL` is the server origin and method paths start with `/api/v1`.

## Requests

- Set `Content-Type: application/json` for JSON bodies.
- Use `Idempotency-Key` for session creation, run creation and clarifications.
- `202` confirms admission. Read run state to obtain the outcome.
- Timestamps use RFC3339. Session and run identifiers are UUIDs.
- Cursors are opaque. Follow [`next_cursor`](list-sessions.md) and [`has_more`](list-sessions.md) where present. Start from the first page after changing filters.

## Errors

| HTTP | Check |
| --- | --- |
| 400 | Request or cursor format |
| 401 | Bearer key or browser session |
| 403 | Access mode. For browser changes to accounts, profiles, templates or services, check [Origin and CSRF](../../operations/sso.md#template-writes) |
| 404 | Resource identifier |
| 409 | Session state, idempotency conflict or exhausted budget |
| 413 | Request size |
| 415 | Content-Type |
| 422 | Field paths in [`error.details`](schema-error.md) |
| 503 | Execution capacity or service availability |

Read [`error.code`](schema-error.md) for the exact category. Retry uncertain transport outcomes with the same body and key. Fix invalid requests before retrying.

An explicitly invalid Authorization header does not fall back to browser authentication. Empty [`PUBLIC_API_KEYS`](../environment.md#env-public-api-keys) disables service commands in `anonymous` and `saml` modes.

[Complete reference](index.md) · [Reliable integration](../../integrations/custom/reliability.md)

## Service selection

[Service codes](../../configuration/secrets.md#services) are order-insensitive and must be unique. An unknown code returns `422 unknown_service` before acceptance. A retry with the same idempotency key and input replays the accepted result without consulting the current catalog. Send an array of code strings in `services`. Session and run responses return [objects with code and nullable ID](schema-serviceref.md) in `services`, manual references in `env_from`, and the names of explicit values in `env_names`. In the [run response](schema-run.md), `harness_env_names` and `hooks[].env_names` identify the variables supplied to each process. A null value means the names are unknown.

## Stored agent output

Actual NUL characters in stored agent messages and tool JSON inputs/results are replaced with Unicode `U+FFFD` (`�`). This lets history remain readable when agent output contains such characters. Literal text containing a backslash followed by `u0000` is preserved.

## Template selection

New sessions require the exact name of an [active catalog entry](../../configuration/templates.md#activity). Unknown and inactive names return `422 unknown_template`, with `template_not_found` or `template_inactive` in `error.details`. Accepted sessions and idempotent replays keep their saved name. Continuation runs do not recheck the catalog.

The [template list](get-templates.md) returns `items`, `next_cursor` and `prev_cursor`, with a default limit of 50 and a maximum of 200. Use `active`, exact `name` or literal `name_contains` filters. The name filters cannot be combined. Keep filters unchanged when following a cursor.
