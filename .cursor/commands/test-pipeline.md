---
description: Run the test pipeline from the test plan through heal
---

# Test pipeline

Run the `conductor` subagent on the feature in the user message. Follow `.cursor/rules/framework.mdc` and `.cursor/rules/pipeline.mdc`.

- Resume `implementation/<task>/` when that folder exists. Start at the stage in `run.md`.
- Do not guess a selector, expected result, credential, test datum, or clarification answer.
- Stop at `needs-user-review`. Quote the open question ids and the non-automatable case ids. Wait for the user.
- Do not write TypeScript yourself. The generator and the healer are the only writers.
- Do not continue after a blocked gate, a 3-round review cap, or attempt 3 of the same test problem.
