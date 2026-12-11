---
feature: saucedemo-post-login
artifact: test-plan
status: approved
---

# Saucedemo post-login test plan

## Objective

Verify critical SauceDemo flows after authentication in a dedicated post-login spec using a **UI login pre-step** (same pattern as `test/login.spec.ts`), then assert inventory, add-to-cart, and sort behavior for TC-1–TC-3.

**Framework exception (user-authorized):** Functional specs normally load `.auth/standard_user.json` via the `SauceDemo Functional Tests` project and must not log in through the UI. Evidence from failed runs showed `page.goto('/')` with project storage state alone does not reach `/inventory.html` (page stays on `https://www.saucedemo.com/`). User direction: if post-login cannot rely on storage-only entry, include login as a pre-step instead of a non-working workaround. This spec therefore uses `test.use({ storageState: { cookies: [], origins: [] } })`, `loginSeed` from `testdata/loginSeeds` (`standard-user`), and `LoginPage.open` / `expectLoaded` / `login` before post-login assertions. `test/login.spec.ts` remains the canonical login UI coverage; this task reuses the same login pattern only as session setup.

## Out of scope

- Invalid credentials, empty-session login errors, and login-only assertions (`expectLoginError`, `expectNotOnInventoryPage`)—covered by `test/login.spec.ts`.
- Auth setup script changes (`src/auth/user.auth.ts`) or fixing storage-state-only navigation for this spec.
- Multi-user roles (only `standard-user` / `loginSeed` fixture).
- Visual regression, performance, and API-only checks.
- Order completion with payment or confirmation assertions beyond what cases below specify.

## Clarifications

| Id | Question | Blocks automation | Status | Answer |
| --- | --- | --- | --- | --- |
| Q1 | For post-login specs, should the first navigation be `page.goto('/inventory.html')`, or `page.goto('/')` with an assertion that the app lands on inventory without using login UI? | yes | answered | Storage-only entry (`goto('/')` with project `storageState`) failed in practice (3/3 attempts never reached `/inventory.html`). User authorized **UI login as pre-step**: empty storage override, `loginPage.open` → `expectLoaded` → `login(loginSeed.username, loginSeed.password)` → `inventoryPage.expectLoaded()`, matching `test/login.spec.ts`. Do not use `goto('/')` with persisted storage as the sole entry for TC-1–TC-3. |
| Q2 | For add-to-cart (TC-2), which single catalog item is in scope—confirm display name **Sauce Labs Backpack** (or provide the exact title the automation should use)? | yes | answered | **Sauce Labs Backpack** |
| Q3 | For sort (TC-3), after choosing **Price (low to high)**, should the first visible product title be asserted as **Sauce Labs Onesie** (lowest listed price on the default inventory), or is a different expected first item required? | yes | answered | After **Price (low to high)**, assert first item **Sauce Labs Onesie** |

## Shared precondition (TC-1–TC-3)

All cases start from the same authenticated inventory session:

1. `test.use({ storageState: { cookies: [], origins: [] } })` for the post-login spec (or describe block).
2. Credentials from `loginSeed` fixture (`testdata/loginSeeds.json`, name `standard-user`; env overrides `SAUCE_USERNAME` / `SAUCE_PASSWORD` per `resolveLoginSeed`).
3. `loginPage.open()` → `loginPage.expectLoaded()` → `loginPage.login(loginSeed.username, loginSeed.password)`.
4. `inventoryPage.expectLoaded()` (URL `/inventory.html`, inventory container visible).

## Cases

### TC-1 UI login pre-step reaches inventory
- Automatable: yes
- Disposition: included
- Reason: Mirrors passing `test/login.spec.ts` pattern; establishes session before post-login checks.
- Data: `loginSeed` (`standard-user`); `baseURL` from `playwright.config.ts` (`https://www.saucedemo.com/` unless `BASE_URL` overrides).
- Steps:
  1. Apply shared precondition (empty storage override, UI login, `inventoryPage.expectLoaded()`).
  2. Assert inventory remains loaded and stable (reuse `inventoryPage.expectLoaded()` or equivalent visibility assertions already satisfied by step 1; no separate login-form assertion required after real UI login).
- Expected: After UI login, user is on inventory; post-login surface is ready for TC-2/TC-3.

### TC-2 Add one product to cart updates cart badge
- Automatable: yes
- Disposition: included
- Reason: Standard SauceDemo inventory/cart controls; session via UI login pre-step.
- Data: Product **Sauce Labs Backpack** (Q2); cart starts empty for the session unless the app pre-seeds cart (assert from live DOM if pre-seeded).
- Steps:
  1. Complete shared precondition (authenticated on inventory via UI login).
  2. Add **Sauce Labs Backpack** (Q2) to the cart via its add-to-cart control.
  3. Assert the shopping-cart badge shows count `1` (or expected count if cart was not empty—document in automation plan after inspection).
  4. Open the cart (shopping-cart link/icon).
  5. Assert the cart page loads and lists **Sauce Labs Backpack** (Q2).
- Expected: Cart badge reflects one added item; cart page shows that line item.

### TC-3 Sort inventory by price low to high
- Automatable: yes
- Disposition: included
- Reason: Sort is a post-login inventory interaction after UI login pre-step.
- Data: Sort option label **Price (low to high)**; first product title **Sauce Labs Onesie** (Q3).
- Steps:
  1. Complete shared precondition (authenticated on inventory via UI login).
  2. Open the inventory sort control and select **Price (low to high)**.
  3. Assert the first product in the inventory list has title **Sauce Labs Onesie** (Q3).
  4. Optionally assert URL remains on `/inventory.html` and inventory container stays visible.
- Expected: List order updates; top visible item is **Sauce Labs Onesie** per Q3.

## Gate

- Open questions: 0
- Non-automatable cases still pending: 0
- Automation plan: clear
- Reason: none

## Approval history

| Timestamp (UTC) | Agent | Verdict | Note |
| --- | --- | --- | --- |
| 2026-12-11T12:29:00Z | planner | draft | Initial test plan |
| 2026-12-11T12:30:00Z | plan-reviewer | needs-user-review | Plan complete; gate blocked on open Q1–Q3. |
| 2026-12-11T12:31:00Z | conductor | user-cleared | User prioritized pipeline completion; login coverage preferred generally but no hard restriction—post-login specs without login UI authorized. |
| 2026-12-11T12:32:00Z | planner | revised | Applied user gate: answered Q1–Q3, updated cases, gate clear. |
| 2026-12-11T12:31:43Z | plan-reviewer | approved | Gate clear; Q1–Q3 answered; TC-1–TC-3 included and automatable. |
| 2026-12-11T12:42:00Z | conductor | user-cleared | User: post-login cannot rely on storage-only entry; use UI login pre-step like login.spec.ts instead of workarounds. |
| 2026-12-11T12:43:00Z | planner | revised | Q1 and TC-1–TC-3 updated for UI login pre-step; framework exception documented; gate clear. |
| 2026-12-11T12:45:00Z | plan-reviewer | approved | Q1–Q3 answered; shared UI login precondition and TC-1–TC-3 included; gate counts match tables. |