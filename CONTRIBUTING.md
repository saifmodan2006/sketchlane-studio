# Contributing to Sketchlane Studio

Thank you for considering a contribution. Sketchlane Studio is a small, local-first, vanilla HTML/CSS/JavaScript design editor. Its value comes from staying simple: no build step, no CDN, no account, and an open JSON design format that anyone — person or AI agent — can read and write.

Please keep that spirit in mind with every change.

## Ways to contribute

- **Report a bug** using the bug report template. Include your browser, operating system, steps to reproduce, and, if possible, the exported Sketchlane JSON that triggers the problem.
- **Request a feature** using the feature request template. Describe the everyday design job it helps with, not only the control you imagine.
- **Add a template** for a real layout: an app screen, a social post, a slide, a flyer, or another repeatable starting point.
- **Improve accessibility**: keyboard operation, focus visibility, labels, contrast, and reduced-motion behaviour.
- **Improve documentation**: clarify the design format, add an example, or fix an inaccurate shortcut.
- **Write or improve an Agent Skill** under `skills/`. Skills must be original writing for this project.
- **Fix a bug or polish the editor** while keeping the vanilla, no-build-step approach.

## Project principles

1. **Local-first.** Designs live in the browser and in files the user exports. Do not add uploads, accounts, analytics, or tracking.
2. **No build step, no CDN.** The editor must run by opening `index.html` or serving the folder statically, including on GitHub Pages and offline.
3. **Vanilla first.** Prefer plain HTML, CSS, and JavaScript. A new dependency needs a strong reason and maintainer agreement before work starts.
4. **Open format.** Any change to the Sketchlane JSON format must update `docs/design-format.md`, keep older version 1 files importable where practical, and be discussed in an issue first.
5. **Small and readable.** Prefer a clear function over a clever abstraction. Future contributors should be able to read the whole editor.
6. **Everyday design jobs.** Features should help someone make a screen, post, or mockup faster. Avoid copying a professional suite feature-for-feature.

## Getting set up

```bash
git clone <your-fork-url> sketchlane-studio
cd sketchlane-studio
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser. There is nothing to install and nothing to build.

To test file import/export and `localStorage` autosave, use the local server rather than a `file://` URL, because browser restrictions differ between the two.

## Making a change

1. Open or comment on an issue first for anything larger than a small fix, so effort is not duplicated.
2. Create a branch with a descriptive name, for example `fix/layer-rename-focus` or `feat/snap-guides`.
3. Keep the change focused. One pull request, one purpose.
4. Match the existing code style: clear names, small functions, comments that explain *why* rather than restating *what*.
5. Test manually in at least one Chromium-based browser and, where practical, Firefox or Safari:
   - Create, select, drag, and resize each element type.
   - Reorder, hide, lock, and rename layers.
   - Change properties and confirm the canvas and exported JSON agree.
   - Duplicate, delete, undo, and redo.
   - Reload the page and confirm autosave restores the design.
   - Export JSON, SVG, and PNG; re-import the JSON.
   - Check the keyboard shortcuts listed in the README.
6. Update documentation in the same pull request when behaviour, shortcuts, or the format change.
7. Add a short entry under **Unreleased** in `CHANGELOG.md`.

## Agent Skills contributions

Skills live in `skills/<skill-name>/SKILL.md` and start with YAML frontmatter:

```markdown
---
name: skill-name
description: One sentence describing when an agent should use this skill.
---
```

A good skill is practical and concise: when to use it, a workflow or checklist, a quality bar, and common mistakes. Write in your own words. Do not copy text from other skill packs, documentation, or websites; link or summarise instead where a reference is essential.

## Pull requests

- Use the pull request template and fill in every section.
- Describe what changed, why, and how you tested it.
- Include a screenshot or short recording for visible editor changes.
- Do not include personal data, private designs, or contact details beyond what a contributor chooses to publish.
- Expect review comments to focus on simplicity, local-first behaviour, format compatibility, and accessibility — not on personal style.

## Reporting security or privacy concerns

Sketchlane Studio has no server and collects no data. If you find a way a crafted design file could harm a user who imports it (for example, script execution or data exposure), please email the maintainer instead of opening a public issue:

- Saif Modan — saifmodan000@gmail.com
- Website: devbysaif.in

## Code of Conduct

All participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md). Be kind, be specific, and assume good faith.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT License](LICENSE).
