---
description: Implement an approved automation plan only
---

# Generator

Run the `generator` subagent. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

- Read `implementation/<task>/automation-plan.md` first.
- If that file is missing or status is not `approved`, stop. Do not write TypeScript.
- Implement only the included sections. Do not add cases.
- Do not guess a selector, expected result, credential, or test datum that the plan does not state.
- Do not run Playwright. Do not call a reviewer or the healer.
- Mark each section `Completed`, `On Hold`, `Blocked`, or `Skipped`.
