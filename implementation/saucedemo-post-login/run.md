---
feature: saucedemo-post-login
artifact: run
status: passed
stage: done
---

# Run — saucedemo-post-login

## Code review (generator vs automation-plan)

**Verdict:** `passed`

**Plan revision reviewed:** Approved automation plan (UI login pre-step, empty `storageState` override, no `inventoryPage.open()` / no TC-1 `expectLoginFormNotVisible`).

### Scope checklist

| Plan item | Status |
| --- | --- |
| Describe `test.use({ storageState: { cookies: [], origins: [] } })` | Present on `post-login inventory` describe |
| Shared UI login pre-step (TC-1–TC-3) | `beforeEach`: `loginPage.open` → `expectLoaded` → `login` → `inventoryPage.expectLoaded` |
| TC-1 — inventory stable after UI login | Title matches intent; `expectLoaded` only (no `expectLoginFormNotVisible`) |
| TC-2 — baseline badge, add, badge assert, cart, product listed | Present; `postLoginInventory` testdata |
| TC-3 — `sortBy`, first title, optional `expectLoaded` | Present |
| No `inventoryPage.open()` in post-login spec | Not used |
| No `storageState` write from post-login | Spec/POs do not persist to `.auth/standard_user.json` |
| `LoginPage.open()` — `goto('/')` only | Matches plan (no `waitForURL` / cookie logic in `open()`) |
| Reuse `testdata/loginSeeds` + `postLoginInventory` | JSON matches plan §6; fixtures wired in `baseTest.ts` |

### Plan fidelity

- Selectors in page objects only; `test/post-login.spec.ts` has no raw selectors and no `new` on page objects.
- Fixtures: `loginPage`, `inventoryPage`, `cartPage`, `loginSeed`, `postLoginInventory` — as planned.
- `CartPage.expectLoaded()` uses `[data-test="cart-contents"]` (plan-allowed selector).
- `LoginPage.expectLoginFormNotVisible()` exists in codebase but is **not** called by post-login spec (per plan).
- No planned assertion, file, or TC-1–TC-3 step missing; no extra post-login auth path beyond the documented UI-login exception.

### Bugs / failure risk (static review)

- TC-2 badge math uses `baselineCount + 1` after `getCartBadgeCount()` — matches plan baseline intent.
- TC-3 `selectOption` then immediate `firstProductTitle()` — acceptable; runner may catch sort timing if flaky (not a plan gap).
- Runtime pass/fail not validated here (plan S6 pending; runner owns execution).

### `test/login.spec.ts` / `user.auth.ts` regression risk

| Touch point | Risk |
| --- | --- |
| `LoginPage.open()` | **Low** — simple `goto('/')` aligns with revised plan; same pattern as login spec and setup. |
| `InventoryPage.expectLoaded()` | **Low** — unchanged URL/container contract; post-login does not use `InventoryPage.open()`. |
| `baseTest.ts` | **Low** — login tests do not request `cartPage` / `postLoginInventory`. |
| `test.use({ storageState: empty })` in login describes | **Unchanged** — independent of post-login describe override. |
| `src/auth/user.auth.ts` | **Low** — still `open` → login → `inventoryPage.expectLoaded()` only. |

**Recommendation for runner:** `npx playwright test test/post-login.spec.ts --retries=0` and `npx playwright test test/login.spec.ts --retries=0` per plan §7.

## Design review (framework.mdc)

**Verdict:** `passed`

**Reviewed revision:** Post–code-review generator (empty `storageState`, `beforeEach` UI login, no `inventoryPage.open()`).

### Framework rules

| Rule | Evidence |
| --- | --- |
| Page Object Model — selectors only in POs | `test/post-login.spec.ts` has no raw locators; inventory/cart/login selectors stay in `InventoryPage`, `CartPage`, `LoginPage`. |
| Fixtures — no `new` page objects in specs | Spec uses `test` / `expect` from `src/fixtures/baseTest.ts` and injected `loginPage`, `inventoryPage`, `cartPage`, `loginSeed`, `postLoginInventory` only. |
| Auth — functional spec session | Default: project `SauceDemo Functional Tests` loads `.auth/standard_user.json` (`playwright.config.ts`). **Approved exception (automation plan §1, test plan):** `post-login inventory` describe sets `test.use({ storageState: { cookies: [], origins: [] } })` (same shape as `test/login.spec.ts`) and runs UI login in `beforeEach` (`open` → `expectLoaded` → `login` → `inventoryPage.expectLoaded`). Scoped to this describe; does not replace setup project or `login.spec.ts` as canonical login coverage. |
| No storage-only entry in post-login spec | `inventoryPage.open()` is not used in `test/post-login.spec.ts`; session establishment matches plan §1 UI pre-step only. |
| Test data outside `src/` | `testdata/postLoginInventory.json` / `postLoginInventory.ts` and `loginSeeds`; TC-2/TC-3 use fixtures, not hardcoded product/sort strings in the spec. |
| Video on functional project | `SauceDemo Functional Tests` has `video: 'on'`; setup project `video: 'off'` is the allowed exception. |
| Storage state per automation plan §8 | Effective context cleared by describe-level `test.use`; **no** `page.context().storageState({ path: '.auth/standard_user.json' })` from post-login tests or POs. |
| `LoginPage.open()` — login navigation only | `goto('/')` with no `waitForURL`, cookie replay, or storage write in `open()` (plan §4). |
| No ad-hoc browser context | Fixtures provide `page` only; no `browser.newContext()` / `context.newPage()` in spec or POs. |

### Duplicate locator / method check

- Inventory cart/sort helpers (`openCart`, `getCartBadgeCount`, `sortBy`, `firstProductTitle`, `addProductToCart`) remain single definitions on `InventoryPage`; no second PO method for the same element/action.
- `CartPage.expectProductListed` is cart-scoped; does not duplicate list-title reads on `InventoryPage`.

### Regression (design / shared surfaces)

| Surface | Assessment |
| --- | --- |
| `LoginPage.open()` | Simple `goto('/')` — shared with `test/login.spec.ts` and `src/auth/user.auth.ts`. |
| `InventoryPage.expectLoaded()` | Unchanged URL + container contract; used after UI login in post-login `beforeEach` and unchanged for login/auth flows. |
| `test/login.spec.ts` | Still empty `storageState` + UI login; post-login describe mirrors pattern without changing login spec structure. |
| `baseTest.ts` | Optional fixtures `cartPage` / `postLoginInventory` only when requested; login tests unaffected. |

No framework rule violations against the approved UI-login exception. Generator does not need to return.

## Approval history

| Timestamp (UTC) | Agent | Verdict | Note |
| --- | --- | --- | --- |
| 2026-12-11T12:33:00Z | code-reviewer | passed | Implementation matches approved automation plan; login.spec regression risk low on shared PO/fixtures. |
| 2026-12-11T12:52:00Z | design-reviewer | passed | PO/fixtures/auth/testdata/video/storage-state align with framework.mdc; no duplicate PO methods or spec rule breaks. |
| 2026-12-11T13:02:00Z | runner | failed | P1 — post-login.spec.ts three failures at InventoryPage.expectLoaded (URL stuck on `/`). |
| 2026-12-11T13:10:00Z | healer | revised | P1 — `open()` awaited `goto('/')` before client redirect; race `waitForURL(/inventory.html/)` with goto. |
| 2026-12-11T12:36:35Z | runner | failed | P2 — post-login.spec.ts three timeouts at InventoryPage.open waitForURL (line 20). |
| 2026-12-11T13:38:00Z | healer | revised | P2 — login DOM after goto `/` ⇒ session cookie not restored; re-persist via addCookies(url), absolute storageState path, revert open() to plan goto. |
| 2026-12-11T12:58:00Z | code-reviewer | passed | Revised generator matches approved automation plan: empty storage, beforeEach UI login, TC-1–TC-3; no post-login `inventoryPage.open()`. |
| 2026-12-11T13:44:00Z | design-reviewer | passed | UI-login exception with empty storage matches approved plan; POM/fixtures/video/no write; no duplicate PO methods. |
| 2026-12-11T12:45:00Z | runner | failed | P3, P4 — post-login TC-2 CartPage.expectLoaded; TC-3 InventoryPage.sortBy timeout; login.spec passed. |
| 2026-12-11T13:48:00Z | healer | revised | P3 — cart page exposes `[data-test="cart-list"]`; `cart-contents` is not a DOM test id. |
| 2026-12-11T12:55:30Z | runner | failed | P4 attempt 2 — TC-3 timeout at InventoryPage.sortBy (line 55). |
| 2026-12-11T13:55:00Z | healer | revised | P4 — `product-sort-container` is the select; descendant ` select` never matched. |
| 2026-12-11T13:00:00Z | runner | passed | P4 — post-login TC-1–TC-3 and login.spec regression passed. |

## Run results

**Commands (latest)**

```bash
npx playwright test test/post-login.spec.ts --retries=0
npx playwright test test/login.spec.ts --retries=0
```

| Spec | Result | Passed | Failed | Skipped / did not run |
| --- | --- | --- | --- | --- |
| `test/post-login.spec.ts` | **passed** | 4 (`setup:user` + TC-1 + TC-2 + TC-3) | 0 | 0 |
| `test/login.spec.ts` | **passed** | 3 (`setup:user` + 2 login cases) | 0 | — |

**Duration:** post-login ~6.6s; login ~6.7s.

### Failure details (post-login) — run 1 (pre-healer)

Shared root cause: after `InventoryPage.open()` (`page.goto('/')`), `InventoryPage.expectLoaded()` times out on URL; page stays on `https://www.saucedemo.com/` instead of `/inventory.html`.

| Test title | Error | Message (excerpt) | File:line |
| --- | --- | --- | --- |
| TC-1 authenticated storage state shows inventory | `Error` | `expect(page).toHaveURL(expected) failed` — expected `/inventory.html$`, received `https://www.saucedemo.com/` | `InventoryPage.ts:23` |
| TC-2 add one product to cart updates cart badge | `Error` | same | `InventoryPage.ts:23` |
| TC-3 sort inventory by price low to high | `Error` | same | `InventoryPage.ts:23` |

**Signature (P1):** `test/post-login.spec.ts|Error|InventoryPage.ts:23`

### Failure details (post-login) — run 2 (post-healer P1)

Command: `npx playwright test test/post-login.spec.ts --retries=0` (after `npx playwright install chromium`).

Shared root cause: `InventoryPage.open()` races `waitForURL(/inventory.html/)` with `goto('/')`; URL never reaches `/inventory.html` (logs show repeated `https://www.saucedemo.com/`).

| Test title | Error | Message (excerpt) | File:line |
| --- | --- | --- | --- |
| TC-1 authenticated storage state shows inventory | `Test timeout of 30000ms exceeded` | `page.waitForURL: Test timeout of 30000ms exceeded` | `InventoryPage.ts:20` |
| TC-2 add one product to cart updates cart badge | `Test timeout of 30000ms exceeded` | same | `InventoryPage.ts:20` |
| TC-3 sort inventory by price low to high | `Test timeout of 30000ms exceeded` | same | `InventoryPage.ts:20` |

**Signature (P2):** `test/post-login.spec.ts|Test timeout of 30000ms exceeded|InventoryPage.ts:20`

### Failure details (post-login) — run 3 (UI-login `beforeEach`; P1/P2 superseded)

| Test title | Error | Message (excerpt) | File:line |
| --- | --- | --- | --- |
| TC-2 add one product to cart updates cart badge | `Error` | `expect(locator).toBeVisible()` failed — `[data-test="cart-contents"]` not found (timeout 5000ms) | `CartPage.ts:14` |
| TC-3 sort inventory by price low to high | `Test timeout of 30000ms exceeded` | `locator.selectOption: Test timeout` — waiting for `[data-test="product-sort-container"] select` | `InventoryPage.ts:55` |

**Signature (P3):** `test/post-login.spec.ts|Error|CartPage.ts:14`

**Signature (P4):** `test/post-login.spec.ts|Test timeout of 30000ms exceeded|InventoryPage.ts:55`

### Failure details (post-login) — run 4 (post-healer P3)

Command: `npx playwright test test/post-login.spec.ts --retries=0`.

| Test title | Error | Message (excerpt) | File:line |
| --- | --- | --- | --- |
| TC-3 sort inventory by price low to high | `Test timeout of 30000ms exceeded` | `locator.selectOption: Test timeout` — waiting for `[data-test="product-sort-container"] select` | `InventoryPage.ts:55` |

**Signature (P4):** `test/post-login.spec.ts|Test timeout of 30000ms exceeded|InventoryPage.ts:55` (attempt 2)

## Retry ledger

| Problem | Signature | Attempt | Max | Result | Related to |
| --- | --- | --- | --- | --- | --- |
| P1 | test/post-login.spec.ts\|Error\|InventoryPage.ts:23 | 1 | 3 | failed | — (pre-approach-change) |
| P2 | test/post-login.spec.ts\|Test timeout of 30000ms exceeded\|InventoryPage.ts:20 | 1 | 3 | failed | P1 (pre-approach-change) |
| P3 | test/post-login.spec.ts\|Error\|CartPage.ts:14 | 1 | 3 | passed | — |
| P4 | test/post-login.spec.ts\|Test timeout of 30000ms exceeded\|InventoryPage.ts:55 | 3 | 3 | passed | — |