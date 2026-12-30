---
name: testing-qa
description: Use when planning or writing tests, doing QA before a client handover or release, or deciding what to automate versus check by hand.
---

# Testing and QA

Testing is buying confidence cheaply: spend effort where a bug costs money,
data, or a client's trust. A freelancer with 20 sharp tests beats a suite of
300 that nobody runs because it takes 40 minutes and flakes daily.

## When to use this skill

- Before handing a site, app, or automation to a paying client.
- A bug reached production and you need a regression net before fixing it.
- Deciding what to automate on a small team with no dedicated QA person.
- A release checklist exists only in someone's head.

## Workflow

1. **List the money paths first.** Signup, login, checkout, booking, form
   submit, password reset. If one of these breaks silently, revenue stops —
   these get automated tests before any cosmetic page does.
2. **Use the pyramid ratio roughly.** Many fast unit tests, fewer integration
   tests, a handful of end-to-end flows (aim: 70/20/10). If E2E exceeds ~15
   flows on a small project, maintenance will eat your Fridays.
3. **Write the failing test before the fix.** Reproduce the bug as a test,
   watch it fail, fix, watch it pass. If you cannot reproduce it, you do not
   understand it yet — keep digging instead of patching on a hunch.
4. **Test boundaries, not middles.** Empty, 1, max, max+1, negative, duplicate,
   expired, and someone else's record. "Quantity 2 works" proves little;
   "quantity 0, -1, and 9999 are rejected" proves the rule.
5. **Name tests as behaviour sentences.** `rejects_expired_coupon` or
   "shows error when email already registered" — a failing name should tell
   the client-facing story without opening the file.
6. **Keep tests independent and fast.** Each test sets up its own data and
   passes alone, in any order, in under ~5 seconds for unit suites. If a
   test needs yesterday's database state, it is a liability, not a test.
7. **Mock at the edges only.** Fake the payment gateway and email sender;
   use the real database and real validation. If everything is mocked, you
   tested your mocks. If nothing is, one sandbox outage blocks the suite.
8. **Do a 15-minute manual pass on real devices.** One Android phone, one
   small laptop window, slow 3G throttling. Check tap targets, keyboard
   covering the submit button, and what happens with images disabled.
9. **Check the unhappy paths by hand.** Wrong password, double-clicked pay
   button, back button after checkout, session expired mid-form. Clients
   find these in the first demo if you do not.
10. **Gate the release on green, then smoke-test production.** Full suite
    under 10 minutes in CI, deploy, then run 5 checks on the live URL:
    home loads, login works, one real form submits, payment test mode,
    error page renders. Roll back first, debug second.

## Example test cases for a booking form

```text
- Books a free slot -> confirmation shown, row saved, email queued
- Books an already-taken slot -> clear error, no duplicate row
- Past date / 31 Feb / empty name -> field error, nothing saved
- Double-clicks submit -> exactly one booking created
- Another user's booking id in URL -> 403/404, never their details
- Phone field with spaces and country-code prefix -> accepted, normalised
```

## Checklist

- [ ] Money paths (auth, checkout, booking, forms) have automated tests
- [ ] Every fixed production bug gained a regression test that failed first
- [ ] Boundary cases covered: empty, max, max+1, duplicate, expired
- [ ] Tests are independent, order-free, and the suite runs under 10 minutes
- [ ] External services mocked; database and validation real
- [ ] No flaky test left "usually passing" — fixed, quarantined, or deleted
- [ ] Manual pass done on a real phone and a narrow browser window
- [ ] Double-submit, back-button, and expired-session paths checked
- [ ] Accessibility basics: keyboard-only flow, visible focus, alt text
- [ ] Post-deploy smoke test run on the live URL, rollback plan known

## Quality bar

You can change code on a Friday, run one command, and know within minutes
whether the money paths still work. If a green suite still leaves you afraid
to deploy, the tests cover the wrong things — rebalance toward behaviour
clients pay for, not lines of code.

## Common mistakes

- **Chasing 100% coverage.** The last 20% is getters and error branches
  nobody hits. Cover risk, not arithmetic; 70–85% on logic is plenty.
- **Testing implementation details.** Asserting a private method was called
  breaks on every refactor while real behaviour rots untested.
- **One giant happy-path E2E.** It fails for 9 different reasons and tells
  you none of them. Split by behaviour; keep E2E for true user journeys.
- **Ignoring flaky tests.** A suite that cries wolf gets muted, then a real
  failure ships. Fix or delete a flake within the week it appears.
- **Only testing as the admin.** Half of real bugs are permissions. Always
  run one pass logged out and one as a second, ordinary user.
- **QA only at the end.** Finding a broken checkout the night before launch
  means no time to fix it well. Test each feature the day it is built.
