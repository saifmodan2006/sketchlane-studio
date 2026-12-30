---
name: workflow-automation
description: Use when automating a repetitive business process — lead routing, invoice chasing, report generation, social posting, or data sync between tools.
---

# Workflow Automation

Good automation removes a boring hour, not a person's judgement. Map the
manual process honestly first — including the exceptions the owner handles
without thinking — or you will automate the easy 80% and break the rest.

## When to use this skill

- A client repeats the same copy-paste between WhatsApp, Sheets, and email.
- Leads, orders, or support tickets need routing, reminders, or follow-ups.
- A weekly report someone assembles by hand from three tools.
- An existing automation double-sends, stalls, or nobody dares touch it.

## Workflow

1. **Shadow the manual process once.** Watch (or get a screen recording of)
   one full run. Note every decision: "if the order is above ₹5,000, I call
   them first." Those unwritten rules are the actual spec.
2. **Count volume and cost before building.** 10 leads/day × 3 minutes =
   30 minutes/day saved; a ₹40,000 build pays back in months, not days.
   If volume is 5/week, a template and a checklist may beat an automation.
3. **Draw the flow with its failure branches.** Trigger → steps → outcomes,
   plus: what if the email bounces, the sheet row is malformed, the API is
   down? If a branch has no answer, that branch will happen in week one.
4. **Pick the trigger deliberately.** Webhook (instant, needs a public
   endpoint), polling (simple, lags minutes, burns quota), or schedule
   (daily digest at 9 a.m.). Match it to urgency: lead alerts in seconds,
   stock reports hourly, invoices daily.
5. **Make every step idempotent.** Tag processed rows with a status or
   timestamp; dedupe on order/lead ID. Automations re-run after crashes —
   a re-run must never send the customer a second invoice or WhatsApp.
6. **Keep a human checkpoint where money or reputation moves.** Draft the
   email, queue the refund, prepare the post — but a person approves above
   a threshold (e.g. discounts >10%, refunds >₹2,000). Full auto-send is
   earned after weeks of clean runs, not assumed on day one.
7. **Log runs like you mean it.** Each run: trigger payload, steps taken,
   outcome, error if any. When the client says "it didn't send yesterday",
   the log answers in one look instead of a day of guessing.
8. **Alert on failure, summarise on success.** Failures ping the owner
   (email/WhatsApp) with what broke and what to do. Successes go in a
   daily digest — "23 leads routed, 2 need review" — not 23 pings.
9. **Handle credentials like client property.** API keys in the client's
   own accounts where possible, stored in a secrets manager or env vars,
   never in the workflow JSON you email around. Document how to rotate.
10. **Hand over with a one-page runbook.** What it does, what triggers it,
    where logs live, how to pause it, who to call. The pause switch matters
    most: one toggle the owner can flip without calling you at midnight.

## Example: lead routing flow

```text
Trigger: website form webhook
  → validate phone/email; if invalid, log + skip (no crash)
  → dedupe: same phone in last 7 days? append note, don't re-alert
  → score: budget field filled = hot → WhatsApp owner immediately
  → else: add to sheet, send welcome email, reminder task in 24h
  → log run; failures alert owner with payload attached
```

## Checklist

- [ ] Manual process observed once; unwritten decision rules captured
- [ ] Volume × minutes saved justifies the build cost
- [ ] Flow diagram includes failure branches, not just the happy path
- [ ] Trigger type matches urgency (webhook/poll/schedule)
- [ ] Steps idempotent; re-runs can't double-send or double-charge
- [ ] Human approval checkpoint above money/reputation thresholds
- [ ] Every run logged with payload, outcome, and error detail
- [ ] Failures alert the owner; successes summarised in a digest
- [ ] Credentials in client's accounts/secrets store, rotation documented
- [ ] One-page runbook handed over, including how to pause it

## Quality bar

Run it for two weeks alongside the manual process. It is done when outputs
match, exceptions land in a review queue instead of vanishing, and the
owner can pause, inspect, and restart it without you.

## Common mistakes

- **Automating a broken process.** If the manual steps are inconsistent,
  automation just produces wrong results faster. Fix the process first.
- **No dedupe.** A form double-submit or webhook redelivery sends two
  welcome messages and creates two CRM leads. Dedupe on a stable ID.
- **Silent failure.** The token expired in March; leads stopped in March;
  noticed in May. Alert on failure and report last-success daily.
- **Full auto-send from day one.** One bad template reaches 500 customers
  before anyone reads it. Approve-first until trust is earned.
- **Keys pasted into shared workflow files.** Exported JSON travels by
  email and WhatsApp. Secrets belong in env vars, referenced by name.
- **No pause switch.** When something goes wrong at 11 p.m., the owner
  needs one toggle, not your phone number.
