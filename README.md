# Sketchlane Studio

**A lightweight, local-first design studio that runs entirely in your browser — free, open source, no account, no subscription.**

### ▶ [Open the live demo](https://saifmodan2006.github.io/sketchlane-studio/) — design something in the next ten seconds, no sign-up.

Sketchlane Studio is a Figma-lite editor for everyday screens and social posts — mobile app screens, landing-page heroes, Instagram posts, wireframes, and quick mockups. It is built with vanilla HTML, CSS, and JavaScript: no build step, no CDN, no account, and no server. Open it, design, and export. Your work stays on your machine.

![MIT License](https://img.shields.io/badge/license-MIT-green.svg)
![Version 0.5.0](https://img.shields.io/badge/version-0.5.0-orange.svg)
![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow.svg)
![No build step](https://img.shields.io/badge/build-none-blue.svg)
![Local-first](https://img.shields.io/badge/local--first-offline%20ready-purple.svg)
![Free, no account](https://img.shields.io/badge/free-no%20account%2C%20no%20paywall-brightgreen.svg)

![Sketchlane Studio preview](docs/preview.svg)

> Preview: `docs/preview.svg` is an original mock of the v0.5.0 editor interface. The design system behind the chrome is documented in [`docs/design.md`](docs/design.md).

## Why this exists — the grudge

> "I got tired of renting my own design files back, one seat at a time. I just need one screen or one post — not a monthly subscription, not another account, and not my work locked in someone else's cloud. So I built the editor I actually wanted: open it, design, export, and the file is mine."
> — Saif Modan, builder of Sketchlane Studio

That is the whole story. Subscription design tools are excellent, and if you design with a team all day they earn their money (see the honest comparison below). But for the everyday job — one app screen, one Instagram post, one client mockup — paying a per-seat monthly fee and keeping your files inside a vendor's cloud is overkill. The named example: **Figma Professional lists a Full seat at $16/mo (prices in USD) on [Figma's official Professional plan page](https://www.figma.com/professional/), checked on 31 December 2026.** Figma also has a free Starter tier with limited access; Sketchlane's answer is different in kind, not just price: the editor itself is yours — MIT-licensed code you can run offline forever, and every design is a plain JSON file on your own disk that no subscription lapse can take away.

**Free, no strings:** every feature in this repository is free under the MIT License. There is no paid tier, no account, no trial countdown, no watermark, and nothing phones home — the editor makes no network requests at all.

**Built with AI help, openly:** Sketchlane Studio was built by Saif Modan with AI assistance — Muse, Meta's AI agent, helped write the code, templates, documentation, and Agent Skills under Saif's direction, and Saif reviewed, corrected, and shipped each release (including rejecting early designs that were not good enough and sending them back). The AI help is disclosed here rather than hidden, because that is how a lot of honest open-source software gets made now.

### Sketchlane vs. Figma Professional — honestly

| | Sketchlane Studio | Figma Professional |
| --- | --- | --- |
| Price | Free forever (MIT open source) | Full seat $16/mo USD, per seat ([official page](https://www.figma.com/professional/), checked 31 Dec 2026) |
| Account | None — open the page and design | Account required; files live in Figma's cloud |
| Works offline | Yes — static files, zero network requests | Primarily a cloud app |
| Your files | Plain JSON on your disk; diff it in Git, hand it to any tool or AI agent | Figma's cloud format, exportable but not a plain open file you own |
| Real-time collaboration | No — single-user; comment pins travel inside the file | **Much stronger** — live multi-user editing, comments, huddles |
| Components & libraries | Local component library in your browser | **Much stronger** — shared team libraries, variants, design systems at scale |
| Vector / pen tools, prototyping, Dev Mode | Basic shapes only; no pen tool or prototyping | **Much stronger** — full vector editing, prototyping, dev handoff |
| Export | PNG 1×/2×/3×, SVG, PDF, CSS design tokens, open JSON | PNG/SVG/PDF and more, with advanced export settings |
| Best for | One screen, post, or mockup, fast, privately, free | Professional product design with a team |

If you need collaboration, prototyping, or a design system, use Figma — it is genuinely better at those. If you need a clean screen or post without a subscription, Sketchlane is built for exactly that.

## Why Sketchlane?

Professional design tools are powerful, but they can be heavy when all you need is a clean screen, a social post, or a layout to share with a client or developer.

Sketchlane Studio focuses on that everyday job:

- **Zero setup** — clone the repository and open `index.html`, or serve the folder with any static file server.
- **Local-first and private** — designs autosave to your browser's `localStorage`. Nothing is uploaded.
- **Offline friendly** — no CDN fonts, scripts, or stylesheets. Once you have the files, it works without a network connection.
- **Open format** — every design is plain JSON (`"format": "sketchlane"`, version 1) that people and AI agents can read, generate, diff, and version-control.
- **Agent-ready** — the repository ships original Agent Skills (`SKILL.md` files) that teach coding agents how to design, build, and maintain projects like this one.
- **Easy to fork** — vanilla code, no framework lock-in, and a small surface area to learn from or extend.

Sketchlane is not trying to replace a full professional design suite. It is the fast lane for everyday design work: open, sketch, export, ship.

### Everyday pain points it solves

- **"I just need one screen / post, not another subscription."** Free and open source (MIT) — no seat fees, no account, no trial countdown.
- **"My files are locked in someone else's cloud."** Designs autosave on your own device and export as plain, readable JSON you can back up, diff in Git, or hand to any tool or AI agent.
- **"The big tools are heavy to install and slow to open."** Sketchlane is a few static files with zero dependencies — open `index.html` and you are designing in seconds, even offline.
- **"I can't share work without forcing people to sign up."** Export PNG/SVG for anyone; share the JSON file itself for full editability.
- **"Good design/backend know-how is scattered across chats and docs."** The bundled library of 25 Agent Skills (`skills/`) packages practical design, frontend, backend, database, AI, automation, testing, DevOps, SEO, social-content, and freelance-business workflows as installable `SKILL.md` files your coding agent can use daily.

Everything here — code, name, interface, templates, preview art, and skills — is original work written for this project. Other products are mentioned in `docs/research.md` only to compare the landscape.

## Features

### Canvas and tools

- Pan and zoom canvas for working at any scale
- Frame, rectangle, circle, line, text, and **image** elements
- Add images three ways: the **Image** toolbar button, **drag & drop** onto the canvas, or **paste** (`Ctrl+V`) straight from your clipboard/screenshot tool. Images are stored inside the design JSON as data URLs, so exports stay self-contained; anything larger than 1600px is downscaled on import to keep files and autosave fast
- Select, drag, and resize with handles
- **Multi-select** — `Shift`-click layers on the canvas or in the Layers panel (or `Ctrl+A`), then move, align, distribute, duplicate, copy, or delete them together
- **Group / ungroup** (`Ctrl+G` / `Ctrl+Shift+G`) — grouped layers move together and show a group chip in the Layers panel; clicking any member selects the whole group, `Alt`-click picks one member. Groups survive duplicate, copy/paste, autosave, and JSON export
- **Comment pins** (`C`) — drop numbered note pins anywhere on the canvas (feedback, to-dos, client requests), edit/resolve/reopen/delete them, show or hide all pins. Pins are saved inside the design JSON and deliberately never appear in PNG/SVG/PDF exports
- **Components** — save any selection (a button, a card, a pricing row) to a local component library with a live preview, then insert it into any design as ordinary editable layers, grouped so they move together. The library persists in your browser across designs
- **Snap guides** — dragging a layer snaps its edges and centre to neighbouring layers and frames, with magenta guide lines
- **Presentation mode** (`P`) — hides all chrome and fits the frame, for showing work; `Esc` exits
- Frame labels with dimensions, floating zoom pill, toasts, and a shortcuts dialog (`?`)
- Polished starter design included so the editor is never a blank page

### Layers

- Layers panel (left, like pro design tools) with filter, type icons, and hover actions
- Show or hide any layer; lock layers to prevent accidental edits — state icons only show when in effect, so the list stays calm
- Rename layers inline

### Properties

- Fill and stroke colour, with a **colour palette and recent colours** row
- Stroke width, opacity, corner radius
- Font size, font weight, and **text alignment** (left / centre / right) for text
- Text content editing
- Precise position and size: `x`, `y`, `width`, and `height`, grouped into Position / Text / Appearance / Align sections

### Editing

- Duplicate and delete elements
- **Copy/paste layers** (`Ctrl+C` / `Ctrl+V`) — pastes offset by 24px with a fresh id, works across designs (clipboard is kept locally, and also written to your system clipboard as JSON when the browser allows)
- **Align tools** — left / centre / right / top / middle / bottom relative to the frame the layer sits in, or to each other for a multi-selection; **distribute** spacing evenly across 3+ layers; every align is undoable
- Undo and redo
- Autosave to `localStorage`
- **Template gallery** — visual previews of every template, rendered live from the template data:
  - Mobile app screen
  - Landing-page hero
  - Instagram post (1080×1080)
  - YouTube thumbnail (1280×720)
  - LinkedIn banner (1584×396, text clear of the profile photo)
  - Pricing cards (Starter / Pro / Team)

### Import and export

- One **Export** menu: PNG at **1× / 2× / 3×**, SVG for the web or further vector editing, **PDF** for sharing/printing (page size matches the design), **CSS design tokens** for developers (the colours, font sizes/weights, and radii the design actually uses, as `:root` custom properties), or design JSON (the open Sketchlane format)
- Import a Sketchlane JSON file to continue editing

## Quick start

### Option 1: Open the file directly

```bash
git clone <your-fork-or-this-repository-url> sketchlane-studio
cd sketchlane-studio
```

Then open `index.html` in a modern browser.

### Option 2: Run a local static server (recommended)

```bash
cd sketchlane-studio
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. A local server gives the most predictable behaviour for file import/export across browsers.

### GitHub Pages

Because Sketchlane Studio is plain static files with no build step, it can be published with GitHub Pages directly from the repository root: enable Pages for the branch that contains `index.html`, and the editor will be served as-is. No build command or output folder is required.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `V` | Select tool |
| `R` | Rectangle tool |
| `O` | Circle tool |
| `T` | Text tool |
| `F` | Frame tool |
| `Delete` / `Backspace` | Delete selected element |
| `Ctrl+C` / `Ctrl+V` | Copy layer / paste layer (or paste an image when no layer is copied) |
| `Shift`-click | Add/remove layer from multi-selection |
| `Ctrl+G` / `Ctrl+Shift+G` | Group / ungroup selected layers |
| `Alt`-click | Select one member of a group |
| `C` | Comment pin tool |
| `Ctrl+A` | Select all layers |
| `Ctrl+D` | Duplicate selection |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+S` | Export design as JSON |
| `Shift+1` | Fit design to screen |
| `P` | Presentation mode (`Esc` exits) |
| `?` | Keyboard shortcuts dialog |

On macOS, use `Cmd` in place of `Ctrl` where your browser allows it; if the browser intercepts a shortcut, use the on-screen controls instead.

## Design JSON

A Sketchlane design is a single JSON document. This makes designs easy to inspect, generate with a script or AI agent, store in Git, and re-import into the editor.

```json
{
  "format": "sketchlane",
  "version": 1,
  "name": "Mobile App Screen",
  "canvas": {
    "background": "#0f172a"
  },
  "elements": [
    {
      "id": "frame-1",
      "type": "frame",
      "name": "Phone frame",
      "x": 80,
      "y": 60,
      "width": 390,
      "height": 844,
      "fill": "#111827",
      "stroke": "#334155",
      "strokeWidth": 1,
      "opacity": 1,
      "radius": 32,
      "text": "",
      "fontSize": 16,
      "fontWeight": 400,
      "visible": true,
      "locked": false
    },
    {
      "id": "title-1",
      "type": "text",
      "name": "Headline",
      "x": 112,
      "y": 140,
      "width": 326,
      "height": 48,
      "fill": "#f8fafc",
      "stroke": "transparent",
      "strokeWidth": 0,
      "opacity": 1,
      "radius": 0,
      "text": "Welcome back",
      "fontSize": 32,
      "fontWeight": 700,
      "visible": true,
      "locked": false
    }
  ]
}
```

Element types are `frame`, `rect`, `circle`, `line`, `text`, and `image` (image elements carry a `src` data URL; text elements carry `textAlign`: `left`, `center`, or `right`). Since v0.5.0 elements may carry a `groupId`, the document carries a `groups` name map, and comment pins live in a top-level `comments` array — all compatible additions to format version 1, so older files still open and older readers can ignore the new fields. The full specification — every field, type, and rule — lives in [docs/design-format.md](docs/design-format.md).

## Agent Skills

This repository ships **25 original Agent Skills** in the `skills/` directory — not only design skills, but the everyday skills builders actually reach for. Each skill is a self-contained `SKILL.md` file with YAML frontmatter (`name` and `description`) that an AI coding agent can load when the task matches.

| Category | Skills |
| --- | --- |
| **Design** | [`frontend-design`](skills/frontend-design/SKILL.md), [`design-system`](skills/design-system/SKILL.md) |
| **Frontend & Mobile** | [`react-frontend`](skills/react-frontend/SKILL.md), [`web-performance`](skills/web-performance/SKILL.md), [`accessibility`](skills/accessibility/SKILL.md), [`mobile-app`](skills/mobile-app/SKILL.md) |
| **Backend & Data** | [`backend-api`](skills/backend-api/SKILL.md), [`database-design`](skills/database-design/SKILL.md), [`authentication-security`](skills/authentication-security/SKILL.md), [`api-integration`](skills/api-integration/SKILL.md), [`payments-billing`](skills/payments-billing/SKILL.md) |
| **AI & Automation** | [`ai-integration`](skills/ai-integration/SKILL.md), [`rag-chatbot`](skills/rag-chatbot/SKILL.md), [`workflow-automation`](skills/workflow-automation/SKILL.md), [`whatsapp-business`](skills/whatsapp-business/SKILL.md) |
| **Quality & DevOps** | [`testing-qa`](skills/testing-qa/SKILL.md), [`debugging`](skills/debugging/SKILL.md), [`code-review`](skills/code-review/SKILL.md), [`git-github-workflow`](skills/git-github-workflow/SKILL.md), [`docker-devops`](skills/docker-devops/SKILL.md) |
| **Growth, Business & Open Source** | [`seo-content`](skills/seo-content/SKILL.md), [`social-media-content`](skills/social-media-content/SKILL.md), [`freelance-client-outreach`](skills/freelance-client-outreach/SKILL.md), [`spec-and-planning`](skills/spec-and-planning/SKILL.md), [`open-source-maintainer`](skills/open-source-maintainer/SKILL.md) |

See [skills/README.md](skills/README.md) for the full categorized index and how to use them with your agent tooling. All skills in this repository are original writing for this project and are MIT-licensed like the rest of the code.

## Project structure

```text
sketchlane-studio/
├── index.html                  # Editor markup
├── css/
│   └── style.css               # Editor styles
├── js/
│   ├── app.js                  # Editor logic (vanilla JavaScript)
│   └── templates.js            # Starter templates
├── README.md                   # This file
├── LICENSE                     # MIT License
├── CONTRIBUTING.md             # How to contribute
├── CODE_OF_CONDUCT.md          # Community expectations
├── CHANGELOG.md                # Release history
├── docs/
│   ├── design-format.md        # Sketchlane JSON format specification
│   ├── design.md               # Editor design system (tokens, icons, density)
│   ├── research.md             # Landscape research and project rationale
│   └── preview.svg             # Original editor preview mock
├── tests/
│   ├── validate-templates.mjs  # Every template element inside its frame
│   └── validate-version.mjs    # Version strings agree across app, UI, README, changelog
├── skills/                     # 25 original Agent Skills (see skills/README.md)
│   ├── README.md               # Categorized index + how to use them
│   ├── frontend-design/SKILL.md
│   ├── design-system/SKILL.md
│   ├── react-frontend/SKILL.md
│   ├── web-performance/SKILL.md
│   ├── accessibility/SKILL.md
│   ├── mobile-app/SKILL.md
│   ├── backend-api/SKILL.md
│   ├── database-design/SKILL.md
│   ├── authentication-security/SKILL.md
│   ├── api-integration/SKILL.md
│   ├── payments-billing/SKILL.md
│   ├── ai-integration/SKILL.md
│   ├── rag-chatbot/SKILL.md
│   ├── workflow-automation/SKILL.md
│   ├── whatsapp-business/SKILL.md
│   ├── testing-qa/SKILL.md
│   ├── debugging/SKILL.md
│   ├── code-review/SKILL.md
│   ├── git-github-workflow/SKILL.md
│   ├── docker-devops/SKILL.md
│   ├── seo-content/SKILL.md
│   ├── social-media-content/SKILL.md
│   ├── freelance-client-outreach/SKILL.md
│   ├── spec-and-planning/SKILL.md
│   └── open-source-maintainer/SKILL.md
└── .github/
    ├── ISSUE_TEMPLATE/
    │   ├── bug_report.md
    │   └── feature_request.md
    └── pull_request_template.md
```

> The documentation, design format, and skills are designed to stay stable even if the editor implementation is reorganised.

## Roadmap

Planned directions, in rough priority order. Nothing here is a promise or a date — issues and pull requests that move these forward are welcome.

- [x] Multi-select, group/ungroup (`Ctrl+G`), comment pins, local components, PDF + CSS-token export (v0.5.0)
- [x] Alignment and distribution tools (left, centre, right, spacing)
- [x] Snap guides while dragging (resizing still open)
- [x] Image elements with local file import
- [x] More templates (YouTube thumbnail, LinkedIn banner, pricing cards; presentation slide and business card still open)
- [x] Copy/paste elements as Sketchlane JSON
- [x] Component-like reusable element sets saved locally (v0.5.0)
- [ ] Optional PWA install for a true offline app experience
- [ ] Accessibility pass: full keyboard operation and screen-reader labels

## Development checks

No dependencies and no build step. The validators run with plain Node:

```bash
node tests/validate-templates.mjs   # every template element inside its frame
node tests/validate-version.mjs     # version consistency across the repo
```

## Contributing

Contributions are welcome — bug fixes, templates, documentation, accessibility improvements, and new skills. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Good first contributions:

- Add a template that solves a real, everyday layout problem.
- Improve keyboard accessibility or focus visibility.
- Clarify the design-format documentation with an example.
- Fix a bug and add a short note to `CHANGELOG.md` under "Unreleased".

## License

Sketchlane Studio is released under the [MIT License](LICENSE).

## Author

Built and maintained by **Saif Modan** — Full Stack AI Engineer, Ahmedabad.

- Website: devbysaif.in
- Email: saifmodan000@gmail.com

If Sketchlane Studio helps you ship a screen, a post, or a client mockup faster, a star on the repository and a kind word to another builder are the best thanks.
