# Changelog

All notable changes to Sketchlane Studio are documented in this file.

The format is based on the Keep a Changelog approach: changes are grouped under **Added**, **Changed**, **Fixed**, **Deprecated**, **Removed**, and **Security**, and versions follow semantic versioning where practical for a small static web app.

## [Unreleased]

### Added

- Nothing yet. Add a short entry here with your pull request.

## [0.3.0] - 2026-12-30

The editor grows up: real images, copy/paste, align tools, three templates people actually ask for, and a full UI polish pass across every section.

### Added

- **Image elements** — add via the Image toolbar button, drag & drop onto the canvas, or paste (`Ctrl+V`) from the clipboard. Stored as a data URL (`type: "image"`, `src`) inside the design JSON; selectable, draggable, resizable, layerable, with opacity/radius/stroke in Properties and a Replace image action. Included in SVG (`<image>` with rounded-corner clip) and PNG export. Images larger than 1600px are downscaled on import so design files and autosave stay light.
- **Copy/paste layers** — `Ctrl+C` copies the selected layer (internal clipboard, a local fallback that survives across designs, and system-clipboard JSON when allowed); `Ctrl+V` pastes it offset by 24px with a new id. Pasting an image works when no layer is copied, and text editing paste is never hijacked.
- **Align tools** — left, centre, right, top, middle, and bottom in the Properties panel, relative to the frame containing the layer or the canvas bounds. Undoable.
- **Templates** — YouTube thumbnail (1280×720), LinkedIn banner (1584×396, text clear of the profile photo), and pricing cards (Starter / Pro / Team).

### Changed

- Full UI/design polish pass: header, toolbar, canvas, layers, properties, shortcuts, status bar, buttons/inputs/selects, scrollbars, focus states, empty state, drag-over drop feedback, and responsive behaviour — consistent tokens, spacing, and typography.
- Starter design redesigned as a polished landing hero with a product-preview card, so first load shows what the editor can do.
- `docs/preview.svg` redrawn as a richer original editor preview for the README.
- Design format docs now specify the `image` type and `src` field (compatible addition within format version 1; only `data:image/` URLs are kept on import — designs never load remote resources).

## [0.2.0] - 2026-12-30

The Agent Skills library grows from five design-leaning skills to **25 skills across everything builders use day to day** — design, frontend, backend, data, AI, automation, quality, DevOps, growth, and freelance business. Every skill is original writing for this project, in the same format: when to use it, a practical workflow, a checklist, a quality bar, and common mistakes.

### Added

- Frontend & Mobile skills: `react-frontend`, `web-performance`, `accessibility`, `mobile-app`.
- Backend & Data skills: `database-design`, `authentication-security`, `api-integration`, `payments-billing`.
- AI & Automation skills: `rag-chatbot`, `workflow-automation`, `whatsapp-business`.
- Quality & DevOps skills: `testing-qa`, `debugging`, `code-review`, `git-github-workflow`, `docker-devops`.
- Growth & Business skills: `seo-content`, `social-media-content`, `freelance-client-outreach`, `spec-and-planning`.

### Changed

- `skills/README.md` is now a categorized index of all 25 skills with one-line guidance on when to load each one.
- Main README skills section updated with the full categorized list and count.

## [0.1.0] - 2026-12-30

Initial public release of Sketchlane Studio: a lightweight, local-first, browser-based design studio for everyday screens and social posts, built with vanilla HTML, CSS, and JavaScript — no build step and no CDN.

### Added

- Pan and zoom canvas with frame, rectangle, circle, line, and text elements.
- Selection, dragging, and resize handles.
- Layers panel with reorder, visibility toggle, lock, and rename.
- Properties panel for fill, stroke, stroke width, opacity, corner radius, font size, font weight, text content, and precise `x` / `y` / `width` / `height`.
- Duplicate, delete, undo, and redo.
- Templates for a mobile app screen, a landing-page hero, and an Instagram post.
- Starter design so the editor opens with something to explore.
- Autosave to `localStorage`; designs stay on the user's machine.
- Export to JSON, SVG, and PNG; import from Sketchlane JSON.
- Keyboard shortcuts: `V`, `R`, `O`, `T`, `F`, `Delete`, `Ctrl+D`, `Ctrl+Z`, `Ctrl+Y`, and `Ctrl+S` (export JSON).
- Open Sketchlane design format, version 1, specified in `docs/design-format.md` so people and AI agents can read and write designs.
- Landscape research and project rationale in `docs/research.md`.
- Original editor preview mock in `docs/preview.svg`.
- Five original Agent Skills under `skills/`: `frontend-design`, `design-system`, `backend-api`, `ai-integration`, and `open-source-maintainer`, each as a `SKILL.md` file with YAML frontmatter.
- Project documentation: README, contributing guide, code of conduct, issue templates, and pull request template.
- MIT License.

### Notes

- Sketchlane Studio works offline once the files are on your machine and can be published as-is on GitHub Pages.
- No account, server, analytics, or tracking is involved; your designs are yours.
