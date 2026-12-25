# AGENTS.md

## Documentation guidelines

Write for administrators deploying Orpheus and developers integrating company systems. Also explain its value and deployment requirements to decision-makers discovering the platform.
Do not describe internal implementation details.
Explain the platform's capabilities and provide practical instructions for getting started quickly and configuring it further.

- Maintain documentation in Russian and English.
  Keep Russian and English pages equivalent, with matching paths under `docs/ru/` and `docs/en/`.
- Follow the principles of Maxim Ilyakhov's “Write, Cut” (Пиши, сокращай). Be concise but substantive.
- Prefer structured content, diagrams, and lists over walls of text.
- Document existing capabilities. Mention a limitation only when it helps the reader complete a task or
  avoid a mistake. Do not imply a roadmap with phrases such as “for now,” “not yet,”
  or similar qualifications. Mention future capabilities only when there is an explicitly
  agreed plan to announce them publicly.
- Describe current behavior without “since version” qualifications,
  historical comparisons, or migration instructions from older APIs.
- Split a thought into two sentences instead of using a semicolon.
- Integrate new and changed capabilities into the documentation as a whole.
  Keep references precise and detailed. In guides, introduce information gradually
  and in a useful order for new readers. Avoid details before readers need them.

## Example guidelines

- Support explanations with practical examples and brief descriptions that help readers understand the topic and take action.
- Link mentions of configuration files, environment variables and API fields to the relevant setup guide, reference entry or API operation in the same language. Preserve literal code examples and avoid links back to the definition being read.
- Prefer short Python examples that explain one integration step at a time.
- Link to AgentBox documentation for AgentBox-specific procedures. Explain how to use those capabilities in Orpheus here.

## Development workflow

- Base documentation and runnable examples on the released revisions in `api/upstream.json`. Do not document uncommitted changes from neighboring repositories as released behavior.
- Run `npm run check` after changes. API pages are generated from the checked-in OpenAPI snapshot. Update them with `npm run api:generate`.
- Pull requests:
  - Request a review from `@OrpheusReview` on every PR.
  - Before merging, wait for CI to pass and `@OrpheusReview` to finish reviewing the latest commit. Only fixes for findings from a completed seventh review are exempt from another review.
- PR reviews:
  - Wait for the review to finish before pushing changes. Pushing changes mid-review cancels it and requires a new review request.
  - Evaluate every comment and fix valid issues. Push the fixes, reply to each comment and resolve each thread. Explain any decisions to decline feedback.
  - If you pushed changes after rounds 1–6, request another review after resolving all threads. A completed review still applies if the commit is unchanged.
  - If a review is incomplete, clear the blocker and request another review even on the same commit, provided fewer than 7 rounds have run.
  - Aim for a review with no findings. Never request more than 7 rounds per PR, including the first review. If round 7 is incomplete, leave the PR open for the maintainer. If round 7 is complete, push only fixes for its findings and wait for CI to pass. Put any other changes in a separate PR.
