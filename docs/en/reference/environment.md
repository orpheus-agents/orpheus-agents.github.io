# Orpheus configuration

Orpheus reads settings from environment variables. In the quick start, Docker Compose reads [`.env`](../getting-started/requirements.md#settings) or [`kubectl` reads it when creating a Secret](../getting-started/kubernetes.md#database). The `serve` command flags take precedence for listener addresses.

| Variable | Default | Purpose |
| --- | --- | --- |
| <span id="env-database-url"></span>`DATABASE_URL` | `required` | PostgreSQL for API, worker, broker and migrations |
| <span id="env-orpheus-config-file"></span>`ORPHEUS_CONFIG_FILE` | [`orpheus.toml`](../configuration/profiles.md) | Path to the credential store configuration for the API and worker |
| <span id="env-orpheus-migrations-dir"></span>`ORPHEUS_MIGRATIONS_DIR` | `migrations` | Migration directory. The --dir flag takes precedence |
| <span id="env-public-api-keys"></span>`PUBLIC_API_KEYS` | `[]` | JSON array of Bearer keys with equal access |
| <span id="env-env-encryption-key"></span>`ENV_ENCRYPTION_KEY` | `required` | API and worker. 32 bytes in padded base64url for session ENV, model API keys and direct credentials |
| <span id="env-broker-encryption-key"></span>`BROKER_ENCRYPTION_KEY` | `unset` | Required on API and broker for [broker services](../configuration/secrets.md#broker). Independent 32 random bytes in padded base64url |
| <span id="env-broker-public-url"></span>`BROKER_PUBLIC_URL` | `unset` | Required on the worker for [broker delivery](../configuration/secrets.md#broker). HTTPS origin without a path prefix |
| <span id="env-broker-signing-key"></span>`BROKER_SIGNING_KEY` | `unset` | Shared by the worker and [broker](../configuration/secrets.md#broker). 32 random bytes in padded base64url |
| <span id="env-harness-env-allowlist"></span>`HARNESS_ENV_ALLOWLIST` | `[]` | JSON array of worker ENV names permitted for [manual references](../configuration/secrets.md#individual-variables) |
| <span id="env-agentbox-api-key"></span>`AGENTBOX_API_KEY` | `required on worker` | AgentBox access. Also supply to API for [template registration](../configuration/templates.md#register) |
| <span id="env-agentbox-api-url"></span>`AGENTBOX_API_URL` | `unset` | Explicit AgentBox API origin. Use the same endpoint settings on API and worker |
| <span id="env-agentbox-domain"></span>`AGENTBOX_DOMAIN` | `agentbox-runtime.ru` | Domain used for `https://api.<domain>` when no explicit API URL is set |
| <span id="env-agentbox-debug"></span>`AGENTBOX_DEBUG` | `false` | Select `http://localhost:3000` unless an explicit API URL is set |
| <span id="env-sandbox-proxy-url"></span>`SANDBOX_PROXY_URL` | `https://sandbox-proxy.agentbox.ru:65181` | Agent proxy: HTTP, HTTPS, SOCKS5 or SOCKS5H. Empty disables injection. See [proxy and authentication compatibility](../configuration/authentication.md#network-proxy) |
| <span id="env-max-concurrent-sessions"></span>`MAX_CONCURRENT_SESSIONS` | `50` | Occupied execution slots, including preparation and finalization |
| <span id="env-default-max-session-tokens"></span>`DEFAULT_MAX_SESSION_TOKENS` | `100000000` | Default token budget for new sessions |
| <span id="env-max-tool-result-bytes"></span>`MAX_TOOL_RESULT_BYTES` | `524288` | Retained tool output bytes |
| <span id="env-max-hook-output-bytes"></span>`MAX_HOOK_OUTPUT_BYTES` | `524288` | Retained hook stdout/stderr bytes |
| <span id="env-max-request-bytes"></span>`MAX_REQUEST_BYTES` | `1048576` | API request body limit in bytes |
| <span id="env-database-ping-timeout"></span>`DATABASE_PING_TIMEOUT` | `2` | Database probe timeout, seconds |
| <span id="env-cancel-grace-seconds"></span>`CANCEL_GRACE_SECONDS` | `30` | Graceful cancellation wait, seconds |
| <span id="env-worker-poll-seconds"></span>`WORKER_POLL_SECONDS` | `1` | Worker polling interval, seconds |
| <span id="env-sandbox-provision-timeout-seconds"></span>`SANDBOX_PROVISION_TIMEOUT_SECONDS` | `120` | Initial sandbox creation and connection deadline, seconds. Applies to new attempts |
| <span id="env-sandbox-paused-retention-days"></span>`SANDBOX_PAUSED_RETENTION_DAYS` | `14` | Worker setting: [paused reusable sandbox retention](../configuration/sandbox-retention.md) after the latest run finishes, integer 1–100 days |
| <span id="env-sandbox-cleanup-batch-size"></span>`SANDBOX_CLEANUP_BATCH_SIZE` | `1000` | [Sessions selected per worker cleanup pass](../configuration/sandbox-retention.md), including retries. Positive integer |
| <span id="env-rpc-timeout-seconds"></span>`RPC_TIMEOUT_SECONDS` | `30` | Individual agent RPC timeout, seconds |
| <span id="env-orpheus-host"></span><span id="env-orpheus-port"></span>`ORPHEUS_HOST / ORPHEUS_PORT` | `0.0.0.0 / 8000` | API listener |
| <span id="env-orpheus-system-host"></span><span id="env-orpheus-system-port"></span>`ORPHEUS_SYSTEM_HOST / ORPHEUS_SYSTEM_PORT` | `0.0.0.0 / 9100` | Process probes and [service metrics](../operations/monitoring.md#service-metrics). Keep access within a trusted network |
| <span id="env-orpheus-browser-auth"></span>`ORPHEUS_BROWSER_AUTH` | `api_only` | api_only, anonymous or saml |
| <span id="env-orpheus-public-url"></span>`ORPHEUS_PUBLIC_URL` | `unset` | Exact external origin for [browser writes](../operations/sso.md#template-writes). HTTPS required for SAML |
| <span id="env-saml-sp-entity-id"></span>`SAML_SP_ENTITY_ID` | `unset` | SP entity ID |
| <span id="env-saml-idp-metadata-file"></span>`SAML_IDP_METADATA_FILE` | `unset` | Path to IdP metadata XML |
| <span id="env-saml-sp-cert-file"></span>`SAML_SP_CERT_FILE` | `unset` | Path to SP certificate |
| <span id="env-saml-sp-key-file"></span>`SAML_SP_KEY_FILE` | `unset` | Path to SP private key |
| <span id="env-browser-session-ttl-seconds"></span>`BROWSER_SESSION_TTL_SECONDS` | `43200` | Browser session lifetime, 300-86400 seconds |

`required` marks a required value. `unset` means no value is configured. SAML fields are required in `saml` mode.

Use the same credential store settings, [`HARNESS_ENV_ALLOWLIST`](#env-harness-env-allowlist) and [`ENV_ENCRYPTION_KEY`](#env-env-encryption-key) on the API and worker. Recreate containers after ENV changes. [Configure services and secrets](../configuration/secrets.md).
