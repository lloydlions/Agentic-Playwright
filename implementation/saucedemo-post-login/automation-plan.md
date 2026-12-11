---
feature: saucedemo-post-login
artifact: automation-plan
status: approved
---

# Saucedemo post-login automation plan

## 1. Objective

Implement TC-1–TC-3 in `test/post-login.spec.ts` under Playwright project **`SauceDemo Functional Tests`** (`dependencies`: `setup:user`, project default `storageState`: `.auth/standard_user.json`). **Session setup uses UI login**, same flow as `test/login.spec.ts`, not `InventoryPage.open()` plus project storage.

**Framework exception (user-authorized, from approved test plan):** Functional specs normally load `.auth/standard_user.json` and avoid UI login. Storage-only entry (`inventoryPage.open()` → `goto('/')` with project `storageState`) did not reach `/inventory.html` in failed runs. This spec **overrides** project storage with empty state and logs in through the UI before post-login assertions. `test/login.spec.ts` remains canonical login coverage; post-login reuses the same pattern only for setup.

**Included case ids:** TC-1, TC-2, TC-3.

| Case | Spec intent |
| --- | --- |
| TC-1 | UI login pre-step reaches inventory; inventory surface ready for TC-2/TC-3. |
| TC-2 | Add **Sauce Labs Backpack**; cart badge reflects added item; cart page lists that product. |
| TC-3 | Sort **Price (low to high)**; first visible product title is **Sauce Labs Onesie**. |

**Playwright project (all cases):**

- Project name: `SauceDemo Functional Tests`
- `dependencies`: `['setup:user']`
- Project `use.storageState`: `.auth/standard_user.json` (unchanged in config)
- **Spec override (required):** `test.use({ storageState: { cookies: [], origins: [] } })` on `test.describe('post-login inventory', …)` — same shape as `test/login.spec.ts` authenticated/guest blocks
- `use.baseURL`: `process.env.BASE_URL` or `https://www.saucedemo.com/`
- `video`: `on`
- Targeted run: `npx playwright test test/post-login.spec.ts --retries=0`

**Shared UI login pre-step (TC-1–TC-3):**

1. Fixtures: `loginPage`, `inventoryPage`, `loginSeed` (`resolveLoginSeed('standard-user')` from `testdata/loginSeeds`; env `SAUCE_USERNAME` / `SAUCE_PASSWORD` per existing resolver).
2. `await loginPage.open()`
3. `await loginPage.expectLoaded()`
4. `await loginPage.login(loginSeed.username, loginSeed.password)`
5. `await inventoryPage.expectLoaded()` — URL `/inventory.html`, inventory container visible

Implement via `test.beforeEach` in the post-login describe block **or** repeat the four steps at the start of each test (match `login.spec.ts` style). **Do not** call `inventoryPage.open()` for authentication or entry.

## 2. Excluded cases

None. Test plan has no `excluded-by-user` cases.

## 3. Selectors

Keep selectors in page objects only. Prefer SauceDemo `data-test` attributes.

### Existing (reuse)

| Element | Selector | Page object |
| --- | --- | --- |
| Inventory container | `[data-test="inventory-container"]` | `InventoryPage` |
| Login username | `[data-test="username"]` | `LoginPage` |
| Login password | `[data-test="password"]` | `LoginPage` |
| Login button | `[data-test="login-button"]` | `LoginPage` |
| Shopping cart link | `[data-test="shopping-cart-link"]` | `InventoryPage` |
| Cart badge | `[data-test="shopping-cart-badge"]` | `InventoryPage` |
| Product sort container / select | `[data-test="product-sort-container"]` / `… select` | `InventoryPage` |
| Inventory item (card) | `[data-test="inventory-item"]` | `InventoryPage` |
| Product title (inventory list) | `[data-test="inventory-item-name"]` | `InventoryPage` |
| Add to cart (Backpack) | `[data-test="add-to-cart-sauce-labs-backpack"]` | `InventoryPage` (via testdata slug) |

**Product scoping for TC-2:** `[data-test="${addToCartTestId}"]` from `postLoginInventory.addToCartTestId`. Confirm slug on first run if DOM differs.

### Cart page

| Element | Selector | Page object |
| --- | --- | --- |
| Cart contents | `[data-test="cart-contents"]` or `[data-test="cart-list"]` (use one confirmed on `/cart.html`) | `CartPage` |
| Line item name | `[data-test="inventory-item-name"]` within cart list | `CartPage` |

### Navigation (login only)

| Action | Target | Page object |
| --- | --- | --- |
| Open login surface | `page.goto('/')` relative to `baseURL` (SauceDemo unauthenticated landing = login form) | `LoginPage.open()` |

**Out of scope for this task’s session setup:** `InventoryPage.open()` (`goto('/')`). Do not use it in `post-login.spec.ts`. Existing method may remain in PO for other use but is **not** part of TC-1–TC-3.

## 4. Page-object actions

### `LoginPage` (reuse; no post-login hacks)

| Method | Behavior |
| --- | --- |
| `open()` | `await this.page.goto('/')` — login entry only; **no** `waitForURL` to inventory, **no** cookie re-persist or storage write inside `open()`. Revert any healer-added complexity so behavior matches simple login landing navigation. |
| `expectLoaded()` | Login form visible (existing). |
| `login(username, password)` | Existing UI login (existing). |

**Do not** add or rely on `expectLoginFormNotVisible()` for TC-1 (redundant after real UI login). Method may exist in codebase; post-login spec does not call it.

### `InventoryPage` (reuse extensions)

| Method | Behavior |
| --- | --- |
| `expectLoaded()` | URL `/inventory.html`, container visible (existing). |
| `getCartBadgeCount()` | Badge count; `0` if badge hidden (existing). |
| `expectCartBadgeCount(n)` | Assert badge visibility/text (existing). |
| `addProductToCart(addToCartTestId)` | Click add button (existing). |
| `openCart()` | Click cart link (existing). |
| `sortBy(optionValue)` | Select sort option by `value` (existing). |
| `firstProductTitle()` | First list item title text (existing). |

`open()` is **not** used in post-login flows per this plan.

### `CartPage` (reuse)

| Method | Behavior |
| --- | --- |
| `expectLoaded()` | `/cart.html`, cart container visible. |
| `expectProductListed(productName)` | Line item name equals `productName`. |

### `src/fixtures/baseTest.ts` (reuse)

- `loginPage`, `inventoryPage`, `cartPage`, `loginSeed`, `postLoginInventory` — no new fixtures required.

## 5. Assertions

### TC-1 — UI login pre-step reaches inventory

1. Describe block has `test.use({ storageState: { cookies: [], origins: [] } })`.
2. Run shared UI login pre-step (section 1).
3. Assert inventory stable: `inventoryPage.expectLoaded()` (second call optional if pre-step already ends with it; no `loginPage.expectLoginFormNotVisible()`).

### TC-2 — Add one product to cart updates cart badge

**Cart baseline (unchanged intent):**

- After UI login pre-step, `baselineCount = await inventoryPage.getCartBadgeCount()`.
- If badge already &gt; 0 at runtime, assert `baselineCount + 1` after add; do not hardcode `1` unless baseline is 0.

**Steps / asserts:**

1. Shared UI login pre-step.
2. `baselineCount = await inventoryPage.getCartBadgeCount()`.
3. `inventoryPage.addProductToCart(postLoginInventory.addToCartTestId)`.
4. `inventoryPage.expectCartBadgeCount(baselineCount + 1)`.
5. `inventoryPage.openCart()`.
6. `cartPage.expectLoaded()`.
7. `cartPage.expectProductListed(postLoginInventory.productName)` — **Sauce Labs Backpack**.

### TC-3 — Sort inventory by price low to high

1. Shared UI login pre-step.
2. `inventoryPage.sortBy(postLoginInventory.sortOptionValue)` — **Price (low to high)** → `lohi` in testdata.
3. `expect(await inventoryPage.firstProductTitle()).toBe(postLoginInventory.firstProductTitle)` — **Sauce Labs Onesie**.
4. Optional: `inventoryPage.expectLoaded()` — still on `/inventory.html`, container visible.

## 6. Test data (`testdata/`)

**Reuse existing files** (no new JSON unless DOM inspection forces testdata edits):

### `testdata/loginSeeds.json` + `loginSeeds.ts`

- Seed name `standard-user` via `loginSeed` fixture (`SAUCE_USERNAME` / `SAUCE_PASSWORD` overrides).

### `testdata/postLoginInventory.json` + `postLoginInventory.ts`

```json
{
  "productName": "Sauce Labs Backpack",
  "addToCartTestId": "add-to-cart-sauce-labs-backpack",
  "sortOptionLabel": "Price (low to high)",
  "sortOptionValue": "lohi",
  "firstProductTitle": "Sauce Labs Onesie"
}
```

Credentials stay in `loginSeeds` only.

## 7. Affected files and impact

| File | Change | Impact |
| --- | --- | --- |
| `test/post-login.spec.ts` | **Revise** — empty `storageState` override; UI login pre-step; drop `inventoryPage.open()` and `expectLoginFormNotVisible` on TC-1 | Self-contained |
| `src/pages/LoginPage.ts` | **Optional revert** — ensure `open()` is simple `goto('/')` only (no healer `waitForURL` / cookie logic in `open()`) | **`test/login.spec.ts`**, **`src/auth/user.auth.ts`** — must keep passing |
| `src/pages/InventoryPage.ts` | No change required for plan mapping; stop using `open()` in post-login spec | **`test/login.spec.ts`** — uses `expectLoaded()` after login only |
| `src/pages/CartPage.ts` | No change if already matches section 4 | None |
| `src/fixtures/baseTest.ts` | No change expected | **`test/login.spec.ts`** |
| `testdata/*` | Reuse | None |
| `playwright.config.ts` | No change | Project storage still applies except spec override |
| `src/auth/user.auth.ts` | No change | Setup artifact unchanged by post-login tests |

**Regression:** After generator revision, run `npx playwright test test/login.spec.ts --retries=0` and `npx playwright test test/post-login.spec.ts --retries=0`.

## 8. Storage-state updates

- **Read:** Project provides `.auth/standard_user.json`; post-login spec **clears** effective storage via `test.use({ storageState: { cookies: [], origins: [] } })` so UI login runs in a clean context.
- **Write:** **None.** Do not call `page.context().storageState({ path: '.auth/standard_user.json' })` from post-login tests. Cart changes are in-session only.

## 9. Implementation sections (status)

| Section | Scope | Status |
| --- | --- | --- |
| S1 | Reuse `testdata/loginSeeds` + `postLoginInventory` | Completed |
| S2 | `LoginPage.open()` simple login navigation (revert healer hacks if present) | Completed |
| S3 | `InventoryPage` cart/sort helpers (already present; no `open()` in post-login) | Completed |
| S4 | `CartPage` + `baseTest` fixtures (reuse) | Completed |
| S5 | Revise `test/post-login.spec.ts` — `test.use` empty storage, shared UI login, TC-1–TC-3 asserts | Completed |
| S6 | Run `npx playwright test test/post-login.spec.ts --retries=0` | Pending |

**Generator preflight (TC-2 / selectors):** If first run fails, confirm `add-to-cart-sauce-labs-backpack`, sort `lohi`, and empty-cart badge via snapshot; adjust testdata only if DOM contradicts JSON.

## Approval history

| Timestamp (UTC) | Agent | Verdict | Note |
| --- | --- | --- | --- |
| 2026-12-11T12:36:00Z | implementation-planner | draft | Initial automation plan for TC-1–TC-3 |
| 2026-12-11T12:40:00Z | implementation-reviewer | approved | TC-1–TC-3 mapped; storage read-only; PO/fixture impact on login.spec documented. |
| 2026-12-11T12:45:00Z | generator | passed | S1–S5 implemented; S6 deferred to runner. |
| 2026-12-11T12:48:00Z | implementation-planner | revised | Realigned to approved test plan: UI login pre-step, empty storage override, drop storage-only `InventoryPage.open()` and TC-1 `expectLoginFormNotVisible`. |
| 2026-12-11T12:52:00Z | implementation-reviewer | approved | Revised plan matches approved test plan: TC-1–TC-3 selectors/actions/assertions/data; empty storage + no write; LoginPage revert impact on login.spec documented. |
| 2026-12-11T12:55:00Z | generator | passed | S1–S5 revised: empty storage, beforeEach UI login, no inventoryPage.open(); S6 deferred to runner. |