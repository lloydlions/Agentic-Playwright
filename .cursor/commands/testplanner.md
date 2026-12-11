---
description: Write only the test plan for one task
---

# Test planner

Run the `planner` subagent. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

- Write or revise only `implementation/<task>/test-plan.md`.
- Put every unknown in Clarifications with status `open`.
- Mark each case `Automatable: yes` or `Automatable: no` with a reason.
- Do not guess a selector, expected result, credential, test datum, or clarification answer.
- Do not call plan-reviewer, implementation-planner, or the generator.
- Stop after the test plan and its approval-history row.
