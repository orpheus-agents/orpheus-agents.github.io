# CLI and agent skill

The CLI manages schedules through the Space API. The `orpheus-space` skill tells the agent how to identify the requester, select their schedules and clarify the repeat rule.

## Installation

Installation in a Linux Codex sandbox. For arm64, replace `arch=amd64` with `arch=arm64`. For another agent, use its skills directory. The commands download the CLI and skill from one [Space release](https://github.com/orpheus-agents/orpheus-space/releases), verify SHA256 and preserve `references/`.

```sh
set -eu
version=v0.17.1
arch=amd64
release="https://github.com/orpheus-agents/orpheus-space/releases/download/$version"
for file in "orpheus-space_${version}_linux_${arch}.tar.gz" "orpheus-space_${version}_skill.tar.gz" checksums.txt; do
  curl -fsSLO "$release/$file"
done
sha256sum --check --ignore-missing checksums.txt
mkdir -p "$HOME/.local/bin" "$HOME/.agents/skills"
tar -xzf "orpheus-space_${version}_linux_${arch}.tar.gz" -C "$HOME/.local/bin"
tar -xzf "orpheus-space_${version}_skill.tar.gz" -C "$HOME/.agents/skills"
export PATH="$HOME/.local/bin:$PATH"
orpheus-space --version
```

Include them in the [sandbox template](../configuration/templates.md) so new sessions can use them. With direct delivery the agent receives these [CLI variables](../reference/space.md#cli).

```dotenv
ORPHEUS_SPACE_HOST=https://space.example.com
ORPHEUS_SPACE_API_KEY=<space-api-key>
```

Open [Settings → Services](../configuration/secrets.md#services). Choose **Direct** delivery. Set the service URL to the Space origin without `/api/v1` and map `ORPHEUS_SPACE_HOST` to the endpoint. Under **Credentials**, enter the ENV name `ORPHEUS_SPACE_API_KEY` and one of the Space [`PUBLIC_API_KEYS`](../reference/space.md#access).

If you have [configured the broker](../configuration/secrets.md#broker), you can choose **Broker** delivery with **Bearer** authentication. The CLI receives the broker URL and a session token. Select this service only when the agent needs the key’s schedule permissions.

## Verify

```sh
orpheus-space services --json
orpheus-space profiles --json
orpheus-space templates --json
orpheus-space schedule list --owner-email alice@example.com --json
```

The skill identifies the requester from verified connector metadata and handles only their schedules. Without verified email, it must not guess the owner. These are agent instructions, not restrictions on the shared API. See [commands, retries and schedule selection](../reference/space-cli.md).

Inside a scheduled run, Space supplies the owner identity for managing only that originating schedule. See [scheduled-run identity](../reference/space-cli.md#scheduled-identity). Shared schedules provide no owner identity for this skill workflow.
