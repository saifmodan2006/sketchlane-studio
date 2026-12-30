# Agent Skills for Sketchlane Studio

This directory contains five original Agent Skills that ship with Sketchlane Studio. Each skill is a single `SKILL.md` file with YAML frontmatter, written for this project and licensed under the MIT License like the rest of the repository.

An Agent Skill is a reusable instruction file for an AI coding agent. The frontmatter tells the agent **when** to load the skill; the body tells it **how** to do the work well: a workflow, a checklist, a quality bar, and the common mistakes to avoid.

## The skills

| Skill | Folder | Load it when |
| --- | --- | --- |
| Frontend Design | [`frontend-design/`](frontend-design/SKILL.md) | Designing or building a user interface — a screen, page, post, or component — including reading and writing Sketchlane JSON designs. |
| Design System | [`design-system/`](design-system/SKILL.md) | Defining or applying design tokens, components, and consistent visual rules across a product. |
| Backend API | [`backend-api/`](backend-api/SKILL.md) | Designing, building, or reviewing an HTTP API, its data model, errors, and security. |
| AI Integration | [`ai-integration/`](ai-integration/SKILL.md) | Adding an AI feature — chat, generation, search, classification, automation — to a product. |
| Open Source Maintainer | [`open-source-maintainer/`](open-source-maintainer/SKILL.md) | Preparing, releasing, documenting, or maintaining an open-source project. |

## How to use them

1. **Copy the skill folder** into wherever your agent tooling looks for skills, or point the tool at this repository's `skills/` directory if it supports that.
2. **Keep the folder name and the frontmatter `name` the same.** Agents use the `description` to decide whether a skill matches the task, so do not delete or shorten it casually.
3. **Load one primary skill per task.** A landing page might use `frontend-design` first and `design-system` for tokens; loading all five at once dilutes the guidance.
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
