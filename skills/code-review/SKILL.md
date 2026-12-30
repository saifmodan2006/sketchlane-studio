---
name: code-review
description: Use when reviewing a pull request, a teammate's or freelancer's code, or your own diff before merge — catching bugs, security holes, and maintenance traps without nitpicking style.
---

# Code Review

A review is a second pair of eyes on risk, not a style contest. The goal is
that production stays boring and the next developer — often future you, at
midnight — can change this code without fear.

## When to use this skill

- A pull request is waiting and "LGTM" would be a lie.
- A freelancer or teammate delivers code you must maintain afterwards.
- Your own diff before merging to main, especially on client projects.
- Reviewing AI-generated code, which reads confidently and errs quietly.

## Workflow

1. **Read the intent before the diff.** Ticket, PR description, linked issue.
   If you cannot state what "done" means in one sentence, ask before
   reviewing — half of review comments are really missing requirements.
2. **Check size first.** Over ~400 changed lines, ask for a split or review
   in sittings; defect detection falls off a cliff in giant PRs. Generated
   files and lockfiles do not count toward the 400.
3. **Hunt correctness before cosmetics.** Off-by-one, null/empty cases,
   error paths swallowed, race conditions, wrong variable in a copy-paste.
   If the logic is wrong, formatting comments are noise — lead with logic.
4. **Trace one real input end to end.** Pick a realistic value and follow it
   through validation, storage, and display. Then trace a hostile one:
   empty string, 10,000 characters, another user's id, a past date.
5. **Audit the trust boundaries.** Every input validated server-side, every
   query parameterised, every record ownership-checked, secrets out of code
   and logs. One missing ownership check is an IDOR waiting for a scanner.
6. **Check data changes twice.** Migrations reversible or backed up? New
   column nullable or defaulted for existing rows? A migration that locks a
   big table at peak hour is an outage with a PR number.
7. **Verify tests actually test.** Do new tests fail without the change?
   Do they assert behaviour or just that a mock was called? Missing test
   for a fixed bug means the bug is scheduled to return.
8. **Flag duplication and mystery.** Same logic in 3 places, a magic number
   with no name, a function doing 4 jobs. Ask "what breaks if this changes?"
   — if nobody can answer, it needs a comment or a split.
9. **Comment with severity and a reason.** "Blocker: this deletes rows
   without a WHERE on user_id" versus "Nit: rename for clarity". Suggest
   the fix, link the convention, and never write just "wrong" or "fix this".
10. **Approve explicitly and promptly.** Aim to review within one working
    day; a PR waiting 3 days gets stale and merge-conflicted. Approve,
    request changes, or say what you are still checking — silence blocks.

## Example review comments

```text
Blocker: `GET /orders/{id}` returns any order by id — add ownership
         check (order.user_id == current_user.id) or users can read
         each other's invoices by incrementing the number.
Question: retry loop has no cap — if the gateway is down, does this
          spin forever and hold the worker? Cap at 3 with backoff?
Nit:     `d` -> `delivery_date`; the next reader will thank you.
Praise:  boundary tests for quantity 0/-1/9999 — exactly right.
```

## Checklist

- [ ] Intent understood; diff actually implements the ticket, nothing extra
- [ ] PR under ~400 meaningful lines or split into reviewable pieces
- [ ] Logic traced with one realistic and one hostile input
- [ ] Inputs validated, queries parameterised, ownership checked per record
- [ ] No secrets, tokens, or personal data in code, logs, or test fixtures
- [ ] Migrations safe for existing rows; rollback or backup considered
- [ ] New tests fail without the change and assert behaviour, not mocks
- [ ] Error paths handled visibly — no silent catch-and-continue
- [ ] Comments labelled blocker/question/nit, each with a reason
- [ ] Decision given within one working day: approve or request changes

## Quality bar

After your review, the author knows exactly what must change and why, and
you would be comfortable being paged for this code at 2am. If you approved
code you did not really read, the review was a rubber stamp with your name
on the incident.

## Common mistakes

- **Nitpicking style while logic burns.** A formatter settles quotes and
  spacing. Spend human attention on correctness, security, and clarity.
- **Reviewing only the diff, never the context.** The changed line looks
  fine; the caller two files away passes it unvalidated user input.
- **"Works on my machine" as approval.** Run the tests or read CI results.
  Green CI plus unread code is still unread code.
- **Vague comments.** "This seems off" forces a guessing game. Name the
  input, the wrong output, and the fix you have in mind.
- **Rewriting instead of reviewing.** Demanding your preferred architecture
  for a working, tested change burns goodwill and days. Block on risk.
- **Letting AI code skip review.** Fluent, well-commented, and subtly wrong
  is the failure mode — trace its inputs and error paths like anyone's.
