---
description: Run code review, then design review
---

# Test review

Review one task in two passes. Do not edit TypeScript and do not add code comments. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

1. Run the `code-reviewer` subagent. Prioritize bugs, behavioral regressions, security issues, and missing planned assertions. Compare the diff with `implementation/<task>/automation-plan.md`.
2. When that verdict is `passed`, run the `design-reviewer` subagent for page objects, fixtures, storage state, and video rules.
3. When code review is `changes-requested`, do not start the design review.

Write findings only in `implementation/<task>/run.md`. Do not run Playwright and do not call the generator or the healer.
