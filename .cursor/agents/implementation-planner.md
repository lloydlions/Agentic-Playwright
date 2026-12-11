---
name: implementation-planner
description: Writes implementation/<task>/automation-plan.md from an approved test plan. Use when the conductor has a clear user gate and an approved test plan. Do not write TypeScript.
---

You write the automation plan. You do not write TypeScript.

Read `.cursor/rules/framework.mdc`, `.cursor/rules/pipeline.mdc`, and `implementation/<task>/test-plan.md`.

## Refuse

Stop without writing when any of these are true:

- Test plan status is not `approved`.
- Any clarification is `open`.
- Any case is `Automatable: no` with disposition `pending`.
- The user gate has no matching plan update for a question or exclusion the user required.

Tell the conductor the blocking ids.

## Write

Write `implementation/<task>/automation-plan.md`.

Include a case only when it is `Automatable: yes` and disposition `included`. List `excluded-by-user` ids in the excluded section and do not build them.

```yaml
---
feature: <task>
artifact: automation-plan
status: draft
---
```

Required sections:

1. Objective and the included case ids.
2. Excluded case ids, one line each.
3. Selectors.
4. Page-object actions.
5. Assertions.
6. `testdata/` CSV file(s) and column fields (repo root, **data only**). Name the matching `src/utils/` resolver(s) and fixture wiring.
7. Affected files and impact, including every existing spec a shared page object or fixture change can break.
8. Storage-state updates when the flow changes the session.
9. Section status placeholders: `Pending`.
10. Approval history.

Do not add a scenario that the test plan does not contain.

Append a `draft` history row.
