# Test Automation Life Cycle

Playwright TypeScript automation for [Sauce Demo](https://www.saucedemo.com/), plus a **Cursor agent pipeline** that plans, implements, reviews, runs, and heals tests without guessing requirements.

## Note to Readers: 
_This is an AI-assisted development where I designed how the framework will looks like, how the agent will work and how will the agentic test-automation process flow will be._

## Stack

- [@playwright/test](https://playwright.dev/) with Page Object Model
- TypeScript (strict)
- Custom fixtures in `src/fixtures/baseTest.ts`
- CSV test data at repo root; utilities and resolvers in `src/utils/`

## Repository layout

| Path | Purpose |
| --- | --- |
| `test/` | Playwright specs (no raw selectors; use injected page objects) |
| `src/pages/` | Page objects |
| `src/fixtures/` | Extended `test` fixture (page objects + data) |
| `src/utils/` | CSV helpers (`csvReader.ts`) and typed dataset resolvers |
| `src/auth/` | Auth setup projects (e.g. `user.auth.ts`) |
| `testdata/` | **CSV files only** — no TypeScript or JSON |
| `.auth/` | Generated storage state (e.g. `standard_user.json`) |
| `implementation/<task>/` | Per-feature `test-plan.md`, `automation-plan.md`, `run.md` |
| `.cursor/rules/` | Framework and pipeline contracts (`framework.mdc`, `pipeline.mdc`) |
| `.cursor/agents/` | Subagents: planner, generator, runner, healer, etc. |
| `.cursor/commands/` | Slash commands such as `/test-pipeline` |

## Test data convention

1. Add or edit `.csv` files under `testdata/`.
2. Expose typed access via `src/utils/<dataset>.ts` using helpers from `src/utils/csvReader.ts`:
   - `testDataPath(fileName)` — absolute path to a file in `testdata/`
   - `readCsvRecords(fileName)` — all rows as objects (header = keys)
   - `readCsvRecord(fileName, predicate)` — one row by filter
   - `readCsvSingleton(fileName)` — first data row (single-row datasets)
3. Wire resolvers into `src/fixtures/baseTest.ts` (or auth setup), not into specs.

Example files:

- `testdata/loginSeeds.csv` — keyed rows (`name`, `username`, `password`, `storageStatePath`)
- `testdata/postLoginInventory.csv` — one row of inventory/cart/sort fields

Environment overrides for the standard user (optional): `SAUCE_USERNAME`, `SAUCE_PASSWORD` in `.env`.

## Playwright projects

Defined in `playwright.config.ts`:

| Project | Role |
| --- | --- |
| `setup:user` | UI login; writes `.auth/standard_user.json` (`video: off`) |
| `SauceDemo Functional Tests` | Depends on setup; default `storageState`; `test/**/*.spec.ts`; `video: on` |

Default base URL: `process.env.BASE_URL` or `https://www.saucedemo.com/`.

Some specs intentionally override storage state (empty session) and log in in-test when storage-only entry does not match app behavior. Document that in the task test plan.

## Prerequisites

- Node.js (LTS recommended)
- `npm install`
- Optional `.env` with `BASE_URL`, `SAUCE_USERNAME`, `SAUCE_PASSWORD`

Install browsers once:

```bash
npx playwright install chromium
```

## Commands

```bash
npm run typecheck

# One spec path only (pipeline rule: always pass a path, --retries=0)
npx playwright test test/login.spec.ts --retries=0
npx playwright test test/post-login.spec.ts --retries=0

npx playwright show-report
```

Live inspection (see `framework.mdc`):

```bash
npx playwright-cli open https://www.saucedemo.com/
npx playwright-cli snapshot
```

## Cursor test pipeline

Orchestration: **conductor** subagent or `/test-pipeline` in chat.

Typical sequence:

1. **planner** → `implementation/<task>/test-plan.md`
2. **plan-reviewer** → quality + user gate (open questions / non-automatable cases)
3. User clears gate in chat
4. **implementation-planner** → `automation-plan.md`
5. **implementation-reviewer** → plan vs test plan
6. **generator** → TypeScript (only agent that writes specs/POs for the task)
7. **code-reviewer** + **design-reviewer**
8. **runner** → single spec with `--retries=0`, retry ledger in `run.md`
9. **healer** on failures (up to 3 attempts per signature)

Other commands: `/testplanner`, `/plan-reviewer`, `/generator`, `/test-review`, `/heal`.

Rules agents must follow:

- Selectors and page actions live in page objects; specs use fixtures.
- Do not guess clarifications — stop at `needs-user-review`.
- `testdata/` is CSV-only; code lives under `src/`.

## Current specs

| Spec | Coverage |
| --- | --- |
| `test/login.spec.ts` | Valid login → inventory; invalid credentials error |
| `test/post-login.spec.ts` | UI login pre-step, inventory, add to cart, price sort |

Task history and run ledgers: `implementation/saucedemo-post-login/`.

## Contributing automation

1. Start `/test-pipeline` with a feature description (kebab-case task folder is created under `implementation/`).
2. Answer clarification questions in chat when the gate blocks.
3. After implementation, run the spec path named in `automation-plan.md` or `run.md`.

Do not commit `.env` or secrets. Storage state under `.auth/` is environment output; regenerate via the setup project.
