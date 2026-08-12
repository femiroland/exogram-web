# Changes Report — Stripe Payment Test Consolidation & Spec Sync

## Summary

Merged `c16_prepared-stripe-payment` into `c7_successfull-stripe-payment`, updated the Stripe payment test to perform a full test payment flow, and synchronized `s1_whitelabel_web-smoke` specs with `s2_nodejs_web-smoke` as the source of truth.

**Total: 31 pending changes** (25 modified, 6 new/untracked)

---

## 1. Stripe Payment — Case Merge (c16 → c7)

| Action | File |
|--------|------|
| Deleted | `tests/specs/s2_nodejs_web-smoke/c16_prepared-stripe-payment.md` |
| Rewritten | `tests/specs/s2_nodejs_web-smoke/c7_successfull-stripe-payment.md` |
| Rewritten | `tests/specs/s1_whitelabel_web-smoke/c7_successfull-stripe-payment.md` |
| Rewritten | `tests/e2e/e2e-sms-manual/payment/stripe_payment_page_availability.spec.ts` |
| Rewritten | `tests/e2e/e2e-whitelabel-manual/payment/stripe_payment_page_availability.spec.ts` |

### New c7 flow (6 steps):

| Step | Action |
|------|--------|
| S01 | Open Funds page |
| S02 | Observe Stripe payment section |
| S03 | Select "Buy $5 Credits" radio button |
| S04 | Click buy credits → Stripe modal opens |
| S05 | Fill test card (4242 4242 4242 4242 / 02/28 / 999) and submit |
| S06 | Observe "payment success" notification |

---

## 2. s1 ↔ s2 Spec Synchronization (s2 = SSOT)

| File | Change |
|------|--------|
| `s1/c7_successfull-stripe-payment.md` | Removed duplicate automation block at S06 |
| `s1/c10_number-activation.md` | S01: fixed `service: Amazon` → random strategy pool; added rate-limiting note |
| `s1/c12_number-activation-by-unloged-user.md` | `data_requirements` → `tn_shared_login_credentials`; env vars → `TN_SHARED_LOGIN_*` |
| `s1/c14_cancel-activation.md` | `automation_status` → `manual`; S01 random strategy; added rate-limiting note; added `code_refs` to S06–S09 |
| `s1/c15_report-activation.md` | **Created** — was missing from s1, copied flow from s2 |

---

## 3. Test Code Audit

**Rule:** Tests should not change application code except `data-testid` attributes.

**Result: Fully compliant.**

- No test imports from `src/` or `@/`
- No `page.evaluate()` alters app behavior (only `localStorage.clear()` for test isolation)
- Stripe iframe selectors (`[name="number"]`) are necessary — Stripe's iframe cannot have `data-testid`
- All app interactions use `getByTestId`, `getByText`, `getByRole`, or URL navigation

---

## 4. Pre-existing Changes (not part of this task)

These files were already modified before this session:

| File | Nature |
|------|--------|
| `.gitignore` | Config |
| `playwright.config.ts` | Test config |
| `src/components/Activation/ReportStatus.vue` | Added `data-testid` |
| `src/components/Modals/Activation/Report/Issue/Details.vue` | Added `data-testid` |
| `src/components/Modals/Activation/Report/Issue/Index.vue` | Added `data-testid` |
| `src/components/Modals/Activation/Report/Issue/ReasonItem.vue` | Added `data-testid` |
| `src/components/Modals/Activation/Report/Issue/ReportSent.vue` | Added `data-testid` |
| `tests/cf-access-setup.ts` | Deleted |
| `tests/fixtures/cfAccess.ts` | New fixture |
| `tests/fixtures/signup.ts` | Modified |
| `tests/actions/auth/confirm_signed_in.ts` | Modified |
| Other e2e spec files (auth, activation, search, history) | Minor fixture import updates |

---

## 5. Test Run Result

```
Running 12 tests using 12 workers — 12 passed (43.6s)
```

All s2 e2e tests pass including the updated Stripe payment flow.
