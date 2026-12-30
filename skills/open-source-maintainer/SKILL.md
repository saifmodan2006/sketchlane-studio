---
name: open-source-maintainer
description: Use when preparing, releasing, documenting, or maintaining an open-source project — README, license, issues, pull requests, and community health.
---

# Open Source Maintainer

Publishing code is the easy part. A maintainable open-source project helps a
stranger succeed in the first five minutes, protects the maintainer's time
for years, and makes its rules clear before conflict arrives.

## When to use this skill

- Preparing a personal project for public release.
- Writing or fixing a README, license, or contribution guide.
- Setting up issue and pull request templates.
- Planning a release, changelog, or roadmap.
- Handling contributions, stale issues, or difficult community moments.

## Workflow

1. **Decide why it is open.** Portfolio, learning, community tool, business
   funnel — the reason shapes licensing, scope, and how much support you
   promise. Write it down for yourself before launch day.
2. **Choose a license deliberately.** MIT or Apache-2.0 for permissive
   reuse, MPL-2.0 or GPL for copyleft. No license means "all rights
   reserved", whatever your intention was. Include the full text and a
   copyright line with your name and year.
3. **Make the README earn its keep.** What it is, why it exists, a preview
   image, features, quick start that actually works from a clean clone,
   usage examples, project structure, roadmap, contributing link, license,
   and how to contact you. Test the quick start exactly as written.
4. **Remove what should not ship.** Secrets, personal data, private designs,
   dead experiments, and huge binaries. Check history, not only the current
   files — a secret in an old commit is still published.
5. **Add the community files.** `CONTRIBUTING.md` with setup and principles,
   a short `CODE_OF_CONDUCT.md` with a reporting route, a `CHANGELOG.md`,
   a `.gitignore`, and issue/pull request templates that ask for the
   information you actually need.
6. **Make contributing easy and bounded.** Label good first issues, describe
   the change you want, and state what is out of scope. A kind "no, because"
   protects both the project and the contributor's weekend.
7. **Release like a professional.** Semantic version, dated changelog entry,
   tagged release, and honest notes about breaking changes and migration.
   Never claim a fix is live until you have verified it live.
8. **Triage on a rhythm you can keep.** Acknowledge issues promptly even when
   the fix waits, close duplicates politely with a link, and archive what is
   stale. Silence reads as abandonment; a short honest reply does not.
9. **Credit people.** Thank contributors in release notes, keep authorship
   accurate, and never present community work as your own.
10. **Protect your energy.** You owe users honesty and reasonable care, not
    unlimited free support. Document common answers, set boundaries kindly,
    and remember a sustainable maintainer beats a burned-out one.

## Release checklist

- [ ] License file present, correct, and matches the README badge
- [ ] README quick start tested from a fresh clone
- [ ] No secrets, personal data, or private files in code or history
- [ ] Changelog entry written with version and date
- [ ] Breaking changes and migration steps called out plainly
- [ ] Issue and pull request templates in place
- [ ] Code of conduct includes a private reporting route
- [ ] Contact details are public-safe and current
- [ ] Version tagged; release notes published
- [ ] Roadmap reflects reality, not wishes from six months ago

## Quality bar

A stranger should be able to understand the project, run it, and make a
first contribution without messaging you. A returning user should be able to
see what changed, what is planned, and whether the project is alive — in
under a minute each.

## Common mistakes

- **Launching without a license.** Enthusiasm is not permission; without a
  license, nobody may legally reuse your work.
- **A README that only describes the code.** Lead with the user's problem
  and the fastest path to a result, then explain internals.
- **Promising support you cannot give.** Set expectations early; it is
  kinder than disappearing later.
- **Accepting every pull request.** Unreviewed scope creep is how small
  tools become unmaintainable. Review for fit, simplicity, and tests.
- **Letting issues rot silently.** Even "not planned, closing with thanks"
  respects the reporter's time.
- **Copying other projects' text or assets.** Write your own documentation
  and skills; borrow ideas with credit, not words without it.
