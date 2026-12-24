# Connect GitHub PR review

Select the bot under **Reviewers** on an open pull request. The [connector](https://github.com/orpheus-agents/orpheus-github-pr-review) finds the personal request through GitHub Search, verifies the assignment and creates a single-run Orpheus session. The result appears in the PR. No inbound webhook is required.

The connector requires Orpheus 0.27.0 or later. For the [quick start](../../getting-started/requirements.md#choose), use the same core version for the API, worker and migrations.

- With [Docker Compose](../../getting-started/launch.md), set `ORPHEUS_VERSION=0.27.0` in the quick-start `.env`.
- With [Kubernetes](../../getting-started/kubernetes.md), set `image: retailcrm/orpheus:0.27.0` in `api.yaml`, `worker.yaml` and `migrate.yaml` before running migrations. The `.env` setting has no effect on these images.

## Separate credentials

- **The connector** publishes reviews. Give a dedicated GitHub user **Write** access to the target repositories and grant its [token](../../reference/github-review.md#connections) **Pull requests: Read and write**.
- **The agent** reads code and discussions. Create a `github` [service](../../configuration/secrets.md#services) that delivers a separate token directly as `GH_TOKEN`. Grant it **Contents: Read-only** and **Pull requests: Read-only**. Keep the connector token outside the sandbox.

In [Orpheus](../../getting-started/requirements.md#choose), create a `review` [profile](../../configuration/profiles.md) and a `github-review` [template](../../configuration/templates.md). Diff verification requires Git, `gh`, Python 3, `base64`, `gzip` and `sha256sum`. Leave the working directory empty for the repository clone. Configure Git to use the `gh` credentials over HTTPS. Verify that the sandbox can read both the PR and the repository.

## Set up one repository

1. Save [compose.yaml](https://github.com/orpheus-agents/orpheus-github-pr-review/blob/v0.9.1/examples/compose.yaml) in a separate directory. Set `services.review.image` to `retailcrm/orpheus-github-pr-review:0.9.1`. Create a `.env` file alongside it with the [connection settings](../../reference/github-review.md#connections). For a local API, [join the quick-start network](../../operations/network.md#review). Restrict polling to your repository, for example `GITHUB_REPOSITORIES=team/api`.
2. In the same directory, create `workflows/review.md` with [workflow settings](../../reference/github-review.md#workflow) and review instructions. Use the names from your Orpheus catalog.

```markdown
---
id: api-review
profile: review
sandbox_template: github-review
services: [github]
language: en
---

Check API response compatibility with existing clients.
For each bug, give a request that reproduces it.
```

Run [one connector instance](../../operations/scaling.md). On ARM, enable amd64 emulation and add `platform: linux/amd64` alongside `image` under `services.review` in `compose.yaml`. Run these commands from the Compose directory. Repeat them after editing workflows or environment settings.

```sh
docker compose config --quiet
docker compose up -d --force-recreate review
docker compose logs --tail=100 review
```

To set project-specific rules, add a [workflow with a repository list](https://github.com/orpheus-agents/orpheus-github-pr-review/blob/v0.9.1/examples/workflows/projects.md) and expand the polling scope. For a PR from a fork, specify the base repository. The general workflow above handles the remaining repositories in scope.

## Partial clone {#partial-clone}

For repositories with a large file history, add [`git_clone_filter`](../../reference/github-review.md#workflow-git-clone-filter) to the workflow’s YAML front matter.

```yaml
git_clone_filter: "blob:none"
```

Git downloads the commit history and directory trees first. Before the agent starts, the connector checks out all files at the pinned HEAD and reads the local diff. The agent reviews the patch from the GitHub API. If its digest changes, the agent does not start.

The local diff and commit list are available offline. Commands such as `git blame` can fetch older file contents on demand. Keep HTTPS access to GitHub available throughout the review.

Omit the field for a new full clone. An existing checkout retains its clone mode. Compare the total `before_run` duration for the same PR revision with and without the filter in two empty workspaces. Extra requests can slow down small projects.

Reuse requires a clean index and no changes to tracked files. Even with a clean `git status`, the hook stops before checkout if the index contains `assume-unchanged` entries or uses `skip-worktree` outside a sparse checkout. After expansion, Git must see all tracked paths. If the hook reports hidden paths, start in an empty workspace.

## Verify the result {#results}

Request a review from the user directly. A team assignment alone does not trigger a review. If no [session](../../web/sessions.md) appears under the `github/pr-review` namespace, check permissions and polling scope. GitHub Search may take time to index a new assignment.

The connector posts findings on diff lines. If a line cannot receive a comment, the review body includes the finding with its path and line number. GitHub clears the request upon publication. Request another review to check the same commit or subsequent fixes.

**Incomplete review.** If the agent reviewed the diff and recorded a required check as blocked under the built-in instructions, the bot publishes confirmed findings and a warning. For example, the agent may lack access to the issue requirements. An explanation in the agent’s final response alone does not trigger a warning. The warning in the submitted review means that required checks remain unfinished even with zero findings. The bot omits recommendations and leaves earlier discussions open.

**Review failed.** If the agent could not review the diff, the run failed or unfinished drafts remain, the bot publishes no findings. The default hook failure message includes the reason when available and omits command output. To show the reason in a [custom template](../../reference/github-review.md#workflow), include <code v-pre>{{ .Reason }}</code>.

On a repeat review, the bot considers its own discussions. It can resolve a fixed finding or revisit an outstanding issue in the same thread. If the original line is outdated, the bot posts a new finding with a link to the previous discussion.

If the diff changes during review, the connector cancels the outdated run. Request a fresh review. After a restart, the connector checks active sessions against GitHub even if a request has disappeared from search.

[Connector and workflow settings](../../reference/github-review.md) · [GitLab review](../gitlab/connect.md)
