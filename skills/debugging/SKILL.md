---
name: debugging
description: Use when something is broken, flaky, slow, or behaving differently in production than locally, and you need the root cause instead of a guess.
---

# Debugging

Debugging is narrowing, not guessing: each step should cut the suspect area
roughly in half. Changing three things at once and hoping is how a one-hour
bug becomes a two-day mystery with new bugs attached.

## When to use this skill

- A client reports "it doesn't work" with no detail and a deadline attached.
- It passes locally, fails in production (or the reverse).
- A test or job fails intermittently — passes on retry, fails at 2am.
- Performance degraded and nobody knows which change did it.

## Workflow

1. **Reproduce it before touching code.** Exact steps, exact input, exact
   account. If you cannot trigger it on demand, add logging and wait for
   data — do not "fix" what you have never seen fail.
2. **Read the actual error, all of it.** First line, last line, and the
   deepest frame in your own code. Half of debugging is noticing the error
   already says "column does not exist" while you inspect the frontend.
3. **Check what changed.** `git log --oneline -20`, deploy time, new env
   vars, expired keys, a dependency bump. If it worked Tuesday and broke
   Wednesday, the diff between those days is your prime suspect list.
4. **Bisect the system, then the code.** Is it frontend, API, database, or
   third party? One `curl` to the endpoint answers that in 30 seconds.
   Then `git bisect` or comment-out halves until the fault is cornered.
5. **Form one hypothesis and test only it.** "The timezone conversion shifts
   bookings after 6:30pm IST" predicts specific failures. If the prediction
   fails, discard the theory — do not bolt exceptions onto it.
6. **Inspect real data, not assumed data.** Print the actual payload, row,
   and headers at the boundary. Bugs love the gap between what you think
   the client sent and the trailing space they actually sent.
7. **Compare working vs broken.** Same request, two accounts; same code, two
   environments. Diff the env vars, versions, and data. The difference list
   is usually under 5 items and the culprit is on it.
8. **For flakes, hunt shared state.** Test order, leftover rows, clock
   boundaries, parallel writes, cache TTLs. Run the single test 20 times;
   if it passes alone but fails in suite, it is pollution, not randomness.
9. **Fix the cause, then add the guard.** A null check that hides corrupt
   data is a postponement. Fix why the value is null, add validation or a
   regression test, and note the incident in one line for future you.
10. **Verify like the reporter.** Re-run their exact steps, on their kind of
    device/account if possible, plus the neighbouring flow you touched.
    "Works on my machine" is not a verification, it is a hope.

## Example: works locally, 500 in production

```bash
curl -i https://example.com/api/bookings        # status + body first
# check logs around that timestamp, deepest frame in your code
git log --oneline --since="2 days ago"          # what shipped?
# compare: env vars present? migration run? node/python version?
# common culprits: missing env var, unrun migration, read-only disk,
# case-sensitive filesystem (works on Mac/Windows, fails on Linux)
```

## Checklist

- [ ] Bug reproduced on demand with written steps and exact input
- [ ] Full error and stack trace read; deepest own-code frame identified
- [ ] Recent changes listed: commits, deploys, env vars, dependencies
- [ ] Fault isolated to one layer (UI / API / DB / third party) by a probe
- [ ] One hypothesis at a time, tested by a prediction that could fail
- [ ] Real payloads/rows inspected at the boundary, not assumed
- [ ] Working vs broken environments or accounts diffed
- [ ] Root cause fixed, not just the symptom suppressed
- [ ] Regression test or validation guard added
- [ ] Reporter's exact steps re-run and neighbouring flow checked

## Quality bar

You can explain the bug in two sentences — what was wrong and why your fix
addresses that cause — and point to a test that fails without the fix. If
the explanation is "I changed some things and it works now", it will be back,
usually during a client demo.

## Common mistakes

- **Shotgun changes.** Editing five files, restarting, and declaring victory
  teaches you nothing and often ships a second bug inside the first fix.
- **Debugging by adding delays.** A `sleep(2)` that "fixes" a race condition
  just moves it to a slower phone. Find the missing await or lock.
- **Trusting cached impressions.** Stale browser cache, old build, wrong
  environment tab — confirm you are looking at the thing that is broken.
- **Only testing the happy account.** Admin sees everything; the bug lives
  in the second user's permissions, empty state, or expired plan.
- **Ignoring the clock.** Timezone, DST, and "works until midnight" bugs
  hide until a boundary. Test 11:59pm and month-end explicitly.
- **No notes during a long hunt.** After 90 minutes you will retry ideas
  from hour one. Keep a scratch list of ruled-out causes as you go.
