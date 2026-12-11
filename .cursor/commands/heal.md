---
description: Patch one open Playwright failure without running the suite
---

# Heal

Run the `healer` subagent. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

- Read the open problem in `implementation/<task>/run.md` before any edit.
- If there is no open failure, or the attempt is already 3, stop.
- Do not guess a selector. Take a missing locator from `npx playwright-cli snapshot`.
- Do not run Playwright. Do not change `Attempt` or `Max`.
- Do not invent scope when the failure contradicts the approved plan.
