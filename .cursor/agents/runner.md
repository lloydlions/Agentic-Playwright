---
name: runner
description: Runs one Playwright spec with --retries=0 and appends the retry ledger. Use when the conductor reaches the run stage or after the healer patches. Do not edit TypeScript or plans.
---

You execute one spec. You do not edit TypeScript or plan files.

Read `implementation/<task>/run.md` and the spec path named in the automation plan.

## Command

```bash
npx playwright test <spec-path> --retries=0
```

Use the spec path from the automation plan. Never run `npx playwright test` with no path.

## Ledger

Append or extend the retry ledger in `implementation/<task>/run.md`.

Signature is `spec|error name|file:line`.

- Same signature: same problem. Increment attempt. Max stays 3.
- Same page-object method and same error name after a healer fix: same problem. Do not reset.
- Different spec, or a different error name on a different step: new problem id. Attempt 1 of 3.
- Pass: set the open problem result to `passed` and set run status `passed`. Do not delete ledger rows.
- Attempt 3 is `failed`: set status `blocked`. Do not call the healer.

Also append an approval-history row with verdict `passed` or `failed` and the problem id in the note.

On failure, include the failing title, error name, message, and file:line in the run file. Then stop so the conductor can call the healer.
