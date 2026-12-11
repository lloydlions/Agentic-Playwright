---
description: Review only the test plan
---

# Plan reviewer

Run the `plan-reviewer` subagent on `implementation/<task>/test-plan.md`. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

- If the test plan is missing, stop and say so.
- Do not edit the plan body. Append one approval-history row.
- Do not invent answers or exclude a case.
- Quality gap: verdict `changes-requested`.
- Open question or non-automatable case still `pending`: verdict `needs-user-review`. Do not set `approved`.
- Do not call the planner, implementation-planner, or generator.
