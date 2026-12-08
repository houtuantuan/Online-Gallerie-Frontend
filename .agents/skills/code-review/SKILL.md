---
name: code-review
description: Review changes in the Color Gallery frontend for bugs, regressions, accessibility issues, and missing regression tests. Use for requests to review a diff, commit, branch, or pull request.
---

# Review Color Gallery changes

Use the repository's `AGENTS.md` for project conventions and verification commands. Review code without editing it unless the user asks for fixes.

## Review workflow

- Use the requested diff, commit, branch, or pull request as the review scope. When no scope is specified, inspect staged, unstaged, and relevant untracked changes. Report defects introduced by the changes under review.
- Trace changed behavior from the route or UI interaction through the component, state, and API request. Inspect callers and tests when they establish how the feature should behave. Run focused local tests when they can settle a finding.
- Apply checks relevant to the diff. For gallery search and the artwork guide, check request payloads, stale requests, and loading, empty, and error states. For route changes, check hash navigation and the GitHub Pages base path. For interactive UI, check accessible names, keyboard operation, and focus. For session changes, check that stale responses cannot restore a signed-out session.
- Prioritize concrete defects and missing regression coverage for changed behavior. Raise visual or style issues when they affect usability. State assumptions when the backend contract or live behavior cannot be confirmed.

## Report findings

Lead with findings ordered by severity. Use `[P1]` for major regressions, `[P2]` for material bugs, and `[P3]` for lower-impact issues worth fixing. Cite the changed file and line, describe the scenario and user impact, and suggest a focused fix. Combine findings that share a cause.

If there are no actionable findings, say so. Report which checks ran and any relevant behavior that remains unverified.
