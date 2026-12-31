# Changelog

All notable changes to Sketchlane Studio are documented in this file.

The format is based on the Keep a Changelog approach: changes are grouped under **Added**, **Changed**, **Fixed**, **Deprecated**, **Removed**, and **Security**, and versions follow semantic versioning where practical for a small static web app.

## [Unreleased]

### Added

- Nothing yet. Add a short entry here with your pull request.

## [0.5.0] - 2026-12-31

Closing the everyday gaps against subscription design tools — groups,
comment pins, reusable components, and developer-friendly export — while
staying local-first, account-free, and dependency-free. The README now tells
the project's story plainly: why it exists, what Figma Professional costs
(verified on Figma's official page), where Figma is still stronger, and that
the project was built by Saif Modan with disclosed AI assistance (Muse).

### Added

- **Group / ungroup layers** (`Ctrl+G` / `Ctrl+Shift+G`, or the Properties
  panel). Grouped layers move together, show a group chip in the Layers
  panel, and clicking any member selects the whole group (`Alt`-click picks
  one member). Groups survive duplicate, copy/paste (including across
  designs), autosave, undo/redo, and JSON export via a `groupId` element
  field plus a top-level `groups` name map.
- **Comment pins** (`C` tool): numbered pins anywhere on the canvas with an
  inline editor — add, edit, resolve/reopen, delete, and show/hide all pins
  from the tool rail. Pins are stored in the design JSON (`comments` array)
  and never appear in PNG/SVG/PDF exports or presentation mode.
- **Components**: save any selection to a local component library (live
  previews, name, layer count, size), persisted in `localStorage` across
  designs, and insert copies into any design as ordinary editable layers,
  grouped so they move together. Delete from the same library dialog.
- **PDF export** — one page sized to the design, generated locally with no
  libraries, for sharing and print.
- **CSS design-token export** — the colours (ordered by usage), font
  sizes/weights, and corner radii the design actually uses, as `:root`
  custom properties in a `.css` file for developer handoff.
- `tests/validate-version.mjs` — version strings must agree across
  `js/app.js`, `index.html`, `README.md`, and this changelog.

### Changed

- README: live-demo link up top, the project's grudge in the builder's own
  words, an honest Sketchlane-vs-Figma-Professional comparison (including
  where Figma is stronger), the verified Figma price with source and date,
  and an explicit AI-assistance disclosure.
- `docs/design-format.md` documents `groupId`, `groups`, and `comments` as
  compatible additions to format version 1.
- Mobile: the tool rail scrolls horizontally instead of overflowing, and
  the Components header button hides on small screens (components stay
  reachable from Properties).

## [0.4.0] - 2026-12-30

The design overhaul: the editor chrome is rebuilt as a calm, light, pro-style
workspace — layers left, properties right, slim icon rail, one accent colour —
and the starter design is fixed so nothing escapes its frame or clips. Design
system documented in `docs/design.md`; every icon is an original inline SVG
(no emoji anywhere in the UI).

### Added

- **Multi-select** — `Shift`-click on canvas or in Layers, `Ctrl+A` for all;
  group move, align-to-each-other, distribute horizontally/vertically,
  duplicate, copy/paste, delete, and nudge, all undoable and autosaved.
- **Snap guides** — dragging snaps edges/centres to neighbouring layers and
  frames with magenta guide lines.
- **Colour palette + recent colours** in Properties; click a swatch to apply
  it as fill. Recents persist in `localStorage`.
- **Export menu** — one primary Export button: PNG at 1×/2×/3× (retina/print),
  SVG, or design JSON.
- **Presentation mode** (`P`, `Esc` exits) — hides all chrome, fits the frame.
- **Template gallery** — modal with live mini-previews rendered from each
  template's own data, replacing the plain dropdown.
- Text alignment (left/centre/right) in Properties, saved as `textAlign` in
  the design JSON and honoured in SVG/PNG export.
- Layer filter, frame name/dimension labels, floating zoom pill, toasts,
  shortcuts dialog (`?`), empty-canvas state, `Shift+1` fit.
- `tests/validate-templates.mjs` — asserts every template element sits inside
  its frame and text boxes are tall enough.

### Changed

- Full visual rebuild: design tokens, 4px spacing grid, grouped properties
  sections, compact grouped header, icon-only tool rail with tooltips,
  layer rows with hover actions (lock/hidden icons only when in effect),
  refined scrollbars/focus/hover states, slide-over panels and bottom tool
  bar on mobile. `docs/preview.svg` redrawn to match.
- Starter design recomposed as a balanced landing hero (headline, subcopy,
  buttons, trust row, chart card, footer) fully inside its frame; template
  decorations that escaped their frames (Instagram/YouTube/LinkedIn glows)
  pulled inside, Instagram headline resized so it no longer clips, pricing
  and button labels properly centred. An autosaved pre-0.4.0 starter is
  detected and replaced with the new one.

### Fixed

- Giant glow circles overlapping the starter frame and hiding the headline's
  second line; emoji toolbar/lock icons; dense dark right panel; cluttered
  shortcuts block and header.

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
