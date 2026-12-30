# Agent Skills for Sketchlane Studio

This directory contains **25 original Agent Skills** that ship with Sketchlane Studio — not only design skills, but the everyday skills people actually reach for: frontend, backend, databases, AI, automation, testing, DevOps, SEO, social content, and freelance business. Each skill is a single `SKILL.md` file with YAML frontmatter, written for this project and licensed under the MIT License like the rest of the repository.

An Agent Skill is a reusable instruction file for an AI coding agent. The frontmatter tells the agent **when** to load the skill; the body tells it **how** to do the work well: a workflow, a checklist, a quality bar, and the common mistakes to avoid.

## Design

| Skill | Load it when |
| --- | --- |
| [`frontend-design/`](frontend-design/SKILL.md) | Designing or building a user interface — a screen, page, post, or component — including reading and writing Sketchlane JSON designs. |
| [`design-system/`](design-system/SKILL.md) | Defining or applying design tokens, components, and consistent visual rules across a product. |

## Frontend & Mobile

| Skill | Load it when |
| --- | --- |
| [`react-frontend/`](react-frontend/SKILL.md) | Building or refactoring a React interface — components, state, data fetching, and forms. |
| [`web-performance/`](web-performance/SKILL.md) | A page feels slow, or you want it fast on real phones and real networks before launch. |
| [`accessibility/`](accessibility/SKILL.md) | Making a site or app usable with a keyboard, screen reader, zoom, or low vision. |
| [`mobile-app/`](mobile-app/SKILL.md) | Planning, building, or shipping a mobile app people keep on their home screen. |

## Backend & Data

| Skill | Load it when |
| --- | --- |
| [`backend-api/`](backend-api/SKILL.md) | Designing, building, or reviewing an HTTP API, its data model, errors, and security. |
| [`database-design/`](database-design/SKILL.md) | Choosing tables, keys, indexes, and migrations that stay fast and safe as data grows. |
| [`authentication-security/`](authentication-security/SKILL.md) | Adding login, sessions, roles, or protecting accounts and data from real attacks. |
| [`api-integration/`](api-integration/SKILL.md) | Connecting a third-party API or webhook without brittle, silent failures. |
| [`payments-billing/`](payments-billing/SKILL.md) | Taking payments, subscriptions, invoices, or refunds without losing or double-charging money. |

## AI & Automation

| Skill | Load it when |
| --- | --- |
| [`ai-integration/`](ai-integration/SKILL.md) | Adding an AI feature — chat, generation, search, classification, automation — to a product. |
| [`rag-chatbot/`](rag-chatbot/SKILL.md) | Building a chatbot that answers from your own documents, website, or support content. |
| [`workflow-automation/`](workflow-automation/SKILL.md) | Automating a repetitive business task end to end, with a human still in control. |
| [`whatsapp-business/`](whatsapp-business/SKILL.md) | Building WhatsApp ordering, booking, or support for a small business — helpful, never spammy. |

## Quality & DevOps

| Skill | Load it when |
| --- | --- |
| [`testing-qa/`](testing-qa/SKILL.md) | Deciding what to test and proving a change works before users find the bug. |
| [`debugging/`](debugging/SKILL.md) | Something is broken and guessing is not working — find the real cause, then fix it. |
| [`code-review/`](code-review/SKILL.md) | Reviewing a change for correctness, security, and maintainability before it merges. |
| [`git-github-workflow/`](git-github-workflow/SKILL.md) | Branching, committing, pull requests, and releases that a team can actually follow. |
| [`docker-devops/`](docker-devops/SKILL.md) | Containerising, deploying, and operating an app so deploys stop being scary. |

## Growth, Business & Open Source

| Skill | Load it when |
| --- | --- |
| [`seo-content/`](seo-content/SKILL.md) | Writing pages and posts that search engines index and humans actually read. |
| [`social-media-content/`](social-media-content/SKILL.md) | Planning and making social posts that teach something and build trust over time. |
| [`freelance-client-outreach/`](freelance-client-outreach/SKILL.md) | Finding businesses, researching them, and sending tailored proposals that get replies. |
| [`spec-and-planning/`](spec-and-planning/SKILL.md) | Turning a vague idea or client brief into a sharp spec, scope, and plan before any code. |
| [`open-source-maintainer/`](open-source-maintainer/SKILL.md) | Preparing, releasing, documenting, or maintaining an open-source project. |

## How to use them

1. **Copy the skill folder** into wherever your agent tooling looks for skills (for example a project `skills/` directory or your agent's user skills folder), or point the tool at this repository's `skills/` directory if it supports that.
2. **Keep the folder name and the frontmatter `name` the same.** Agents use the `description` to decide whether a skill matches the task, so do not delete or shorten it casually.
3. **Load one primary skill per task**, plus at most one supporting skill. A client landing page might use `frontend-design` first and `seo-content` second; loading all 25 at once dilutes the guidance.
4. **Pair `frontend-design` with the format spec.** When an agent creates or edits a Sketchlane design, it should follow `frontend-design/SKILL.md` together with `docs/design-format.md`, then hand the human a `.json` file to import into Sketchlane Studio.
5. **Adapt, then share back.** Fork a skill for your own stack, keep the writing original, and consider contributing improvements upstream so the next builder benefits.

## Writing a new skill

- Start with YAML frontmatter: a lowercase hyphenated `name` and a one-sentence `description` that says when to use the skill.
- Keep it practical and concise — roughly 60 to 120 lines. A skill an agent can hold in context beats an encyclopedia it skims.
- Include: when to use it, a step-by-step workflow or checklist, a quality bar, and common mistakes.
- Write in your own words. Do not copy text from other skill packs, documentation, or websites.
- Prefer concrete rules ("one primary action per screen") over vague advice ("make it beautiful").
- Test it: give an agent a real task with only your skill loaded and see whether the output improves.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the contribution process.

## Author

Written by **Saif Modan** — Full Stack AI Engineer, Ahmedabad.

- Website: devbysaif.in
- Email: saifmodan000@gmail.com
