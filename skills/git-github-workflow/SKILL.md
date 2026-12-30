---
name: git-github-workflow
description: Use when setting up a repository, branching, committing, opening pull requests, resolving merge conflicts, or publishing a project on GitHub.
---

# Git and GitHub Workflow

Git is your undo button and your audit trail. Used well, a freelancer can
experiment freely, a client can see exactly what changed, and no "final_v3"
folder ever darkens a desktop again.

## When to use this skill

- Starting a client or open-source project and setting up the repository.
- Work is piling up uncommitted because "it isn't finished yet".
- A merge conflict, detached HEAD, or bad commit needs untangling.
- Publishing a portfolio project that recruiters or clients will judge.

## Workflow

1. **Initialise with the boring essentials.** `git init`, a `.gitignore`
   before the first commit (dependencies, `.env`, build output, OS files),
   a README with what/run/deploy in 10 lines. Secrets committed once live
   in history forever — rotate them, deleting the file is not enough.
2. **Branch per task, short-lived.** `feat/booking-form`, `fix/login-loop`,
   merged within days, not weeks. If a branch lives past ~5 working days,
   it is quietly becoming a merge-conflict farm — split it.
3. **Commit small, commit working.** Each commit compiles and does one thing;
   aim for a few per day, not one 2,000-line Friday dump. If you cannot
   describe it in one line, it is probably two commits.
4. **Write messages your future self can search.** Imperative subject under
   ~50 characters ("Add slot conflict check to booking"), body explaining
   why when it is not obvious. "fix", "update", and "asdf" are archaeology
   problems you are creating for yourself.
5. **Stage deliberately.** `git add -p` or named files, then `git diff
   --staged` before committing. This 20-second habit stops debug prints,
   local config, and the client's real data riding along in fixtures.
6. **Pull before you push, rebase your own branch.** `git pull --rebase` on
   a feature branch keeps history linear; never rebase a shared branch
   others have pulled. Force-push only your own branch, with
   `--force-with-lease`, never plain `--force` on main.
7. **Open PRs that review themselves.** Title = the change, body = why,
   what to test, screenshot for UI. Link the issue (`Closes #12`). A PR
   description of "." guarantees a slow, confused review.
8. **Resolve conflicts by understanding, not choosing sides blindly.** Open
   the file, read both versions, keep the combined intent, run tests.
   `git checkout --ours` on a file you have not read is data loss with
   extra steps.
9. **Protect main like production.** Require PR + passing CI to merge, no
   direct pushes, even solo — the one time you push a hotfix at 1am is the
   time it breaks the build for the client's morning demo.
10. **Tag releases and keep the repo presentable.** `v1.0.0` tags for
    handovers, a licence file for open source, topics and a live-demo link
    in About. Clients do read this page before replying to your proposal.

## Everyday commands

```bash
git switch -c feat/booking-form     # new branch for one task
git add -p && git diff --staged     # stage deliberately, review it
git commit -m "Add slot conflict check to booking"
git pull --rebase origin main       # update branch, linear history
git push -u origin feat/booking-form
gh pr create --fill                 # PR with title/body from commits
git log --oneline -10               # what happened lately?
git restore <file>                  # discard uncommitted changes (careful)
```

## Checklist

- [ ] `.gitignore` committed before code; no `.env` or secrets in history
- [ ] README says what it is, how to run it, and how it deploys
- [ ] One short-lived branch per task, merged within days
- [ ] Commits small, working, one purpose, searchable messages
- [ ] Staged diff reviewed before every commit
- [ ] Own branch rebased; shared branches never rewritten
- [ ] PR explains why, links issue, shows UI screenshots where relevant
- [ ] Conflicts resolved by reading both sides, tests run after
- [ ] Main protected: PR + green CI required, no direct pushes
- [ ] Releases tagged; licence, topics, and demo link set on GitHub

## Quality bar

Any commit on main can be deployed, any change can be explained from its
message and PR, and a new collaborator can clone, run, and ship a small fix
on day one. If history needs a narrator, the workflow — not the people —
needs fixing.

## Common mistakes

- **Committing secrets "temporarily".** Bots scan public pushes in minutes.
  Rotate the key immediately; history rewriting alone does not un-leak it.
- **One giant commit per week.** Unreviewable, un-revertable, and the first
  conflict becomes a day of archaeology. Small commits are cheap insurance.
- **Working directly on main.** No review, no CI gate, no clean revert.
  Branch even when solo; future you is a collaborator too.
- **`git add .` without looking.** That is how `node_modules`, local
  databases, and client exports get published. Stage, diff, then commit.
- **Force-pushing shared branches.** Teammates' work vanishes and trust
  follows it. `--force-with-lease` on your own branch only.
- **A README that says "TODO".** For portfolio and client repos the README
  is the first impression; 10 honest lines beat a generated wall of badges.
