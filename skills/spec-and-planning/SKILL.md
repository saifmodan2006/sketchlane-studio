---
name: spec-and-planning
description: Use when turning a vague idea or client brief into a sharp spec before coding — interrogating requirements, scoping in and out, acceptance criteria, milestones, and honest estimates.
---

# Spec & Planning

Most project pain is decided before the first line of code: a vague brief quietly
becomes three different products in three heads. A one-page spec written now is
cheaper than a rebuild argued about in week six.

## When to use this skill

- A client says "build me an app like X" with no detail behind it.
- Starting a side project you actually intend to finish and ship.
- Quoting a fixed price and needing the scope to stop moving.
- A project keeps growing mid-build and needs re-scoping on paper before it eats the margin.

## Workflow

1. **Interrogate the problem, not the features.** Ask: who hurts, how
   often, what do they do today, what does it cost them? "Clinics lose
   after-hours bookings" is a problem. "Needs AI" is a guess wearing a
   solution's clothes. If they cannot name the user, stop and find out.
2. **Write the one-sentence outcome.** "A patient can book, reschedule, or
   cancel in under 60 seconds without calling." If the sentence needs
   three "ands", you have three projects — pick the one that pays first.
3. **List scope in and scope out, explicitly.** In: booking, reminders,
   calendar sync. Out: payments, multi-clinic, native apps — each with
   "phase 2" or "never". The out-list prevents more arguments than the
   in-list ever will; unwritten exclusions become assumed inclusions.
4. **Write user stories with numbers.** "As a receptionist, I see today's
   bookings in one screen and export them to CSV." Cap v1 at 5–8 stories.
   If story nine is "admin analytics dashboard", it is phase 2 by default.
5. **Sketch the data model on paper.** Entities, key fields, relationships:
   `Patient 1—n Booking n—1 Slot`. Ten minutes here surfaces the question
   that otherwise ambushes you in week three: "can one patient book for
   a family member?" Decide it now, in writing.
6. **Define acceptance criteria per story.** Testable, binary, no adjectives:
   "Booking confirmed by message within 30 seconds; double-booking the
   same slot is impossible; works on a 3-year-old Android phone."
   "Fast and user-friendly" cannot be tested and will be argued about.
7. **Name the risks with a fallback each.** Third-party API approval takes
   2 weeks → start it day one. Client content arrives late → launch with
   placeholder copy they approved. A risk without a fallback is just worry.
8. **Estimate as a range, tied to unknowns.** "4–6 weeks: 4 if the calendar
   API behaves, 6 if we need a custom sync." A single number is a promise
   you will break; a range with named drivers is a plan. Multiply your
   gut estimate by 1.5 — integration and feedback rounds live in that gap.
9. **Cut milestones that demo something real.** Week 2: booking flow
   clickable end to end. Week 4: reminders firing. Never "backend 80%
   done" — a milestone the client cannot click is not a milestone.
10. **Agree the definition of done before starting.** Deployed where, tested
    on what devices, who signs off, how many revision rounds, what counts
    as a bug versus a new request. Get a "yes, this page" in writing (an email reply counts) before coding.

## Spec skeleton (one page)

```text
Problem:      Clinics lose bookings when the front desk closes at 8 p.m.
Outcome:      Patients book/reschedule/cancel in <60s, any hour, no call.
In scope:     WhatsApp booking, reminders, Google Calendar sync, CSV export
Out of scope: Payments, native app, multi-branch (phase 2 candidates)
Stories (6):  patient books / patient cancels / receptionist sees today...
Data:         Patient 1-n Booking n-1 Slot; Booking.status enum listed
Acceptance:   confirm <30s; no double-booking; works on old Android
Risks:        WhatsApp API approval (apply day 1); late client content
Estimate:     4-6 weeks; fixed quote after API approval lands
Done =        live on client number, 2 revision rounds, sign-off by owner
```

## Checklist

- [ ] Problem stated with a named user and a cost, not just a feature list
- [ ] One-sentence outcome the client agreed to in writing
- [ ] Scope-out list written and shared, not just scope-in
- [ ] 5–8 user stories maximum for v1; the rest parked as phase 2
- [ ] Data model sketched: entities, fields, relationships, enums
- [ ] Acceptance criteria testable and binary for every story
- [ ] Top 3 risks named, each with a fallback and an owner
- [ ] Estimate given as a range with named drivers, gut number × 1.5
- [ ] Milestones each demo something clickable, dated by week
- [ ] Definition of done covers deployment, devices, revisions, sign-off

## Quality bar

A developer who was not in the room should be able to build v1 from the spec
without guessing what the client meant, and the client should be able to point
at any line and say "yes, that" or "no, change it" before money is spent.

## Common mistakes

- **Accepting the feature list as the brief.** "Add a dashboard" hides the
  real need. Ask what decision the dashboard informs; often a weekly email
  report solves it in a day instead of a month.
- **No scope-out list.** Everything not excluded gets assumed included,
  usually discovered at the final demo. Write the exclusions down.
- **Single-number estimates.** "Three weeks" becomes a broken promise at
  week four. Ranges with drivers keep trust when reality intervenes.
- **Acceptance criteria with adjectives.** "Intuitive", "fast", "modern"
  are opinions. Replace with seconds, clicks, and device names.
- **Milestones nobody can click.** "API 90% complete" hides slippage until
  integration week. Demo-able slices expose problems while they are cheap.
- **Skipping the written yes.** A verbal "sounds good" mutates in memory.
  One reply-all "approved" on the spec page settles later disputes.
