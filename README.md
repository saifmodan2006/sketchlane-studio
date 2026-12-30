# Sketchlane Studio

**A lightweight, local-first design studio that runs entirely in your browser.**

Sketchlane Studio is a Figma-lite editor for everyday screens and social posts — mobile app screens, landing-page heroes, Instagram posts, wireframes, and quick mockups. It is built with vanilla HTML, CSS, and JavaScript: no build step, no CDN, no account, and no server. Open it, design, and export. Your work stays on your machine.

![MIT License](https://img.shields.io/badge/license-MIT-green.svg)
![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow.svg)
![No build step](https://img.shields.io/badge/build-none-blue.svg)
![Local-first](https://img.shields.io/badge/local--first-offline%20ready-purple.svg)

![Sketchlane Studio preview](docs/preview.svg)

> Preview: `docs/preview.svg` is an original mock of the editor interface, included so the README renders well before you run the app.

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
- **"Good design/backend know-how is scattered across chats and docs."** The bundled Agent Skills (`skills/`) package practical frontend-design, design-system, backend-API, AI-integration, and open-source-maintainer workflows as installable `SKILL.md` files your coding agent can use daily.

Everything here — code, name, interface, templates, preview art, and skills — is original work written for this project. Other products are mentioned in `docs/research.md` only to compare the landscape.

## Features

### Canvas and tools

- Pan and zoom canvas for working at any scale
- Frame, rectangle, circle, line, and text elements
- Select, drag, and resize with handles
- Starter design included so the editor is never a blank page

### Layers

- Layers panel with reorder controls
- Show or hide any layer
- Lock layers to prevent accidental edits
- Rename layers inline

### Properties

- Fill and stroke colour
- Stroke width
- Opacity
- Corner radius
- Font size and font weight for text
- Text content editing
- Precise position and size: `x`, `y`, `width`, and `height`

### Editing

- Duplicate and delete elements
- Undo and redo
- Autosave to `localStorage`
- Templates for common starting points:
  - Mobile app screen
  - Landing-page hero
  - Instagram post

### Import and export

- Export design as JSON (the open Sketchlane format)
- Export as SVG for the web or further vector editing
- Export as PNG for sharing anywhere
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
| `Ctrl+D` | Duplicate selected element |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+S` | Export design as JSON |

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

Element types are `frame`, `rect`, `circle`, `line`, and `text`. The full specification — every field, type, and rule — lives in [docs/design-format.md](docs/design-format.md).

## Agent Skills

This repository ships five original Agent Skills in the `skills/` directory. Each skill is a self-contained `SKILL.md` file with YAML frontmatter (`name` and `description`) that an AI coding agent can load when the task matches.

| Skill | Use it when |
| --- | --- |
| [`frontend-design`](skills/frontend-design/SKILL.md) | Designing or building a user interface, including reading and writing Sketchlane JSON |
| [`design-system`](skills/design-system/SKILL.md) | Defining tokens, components, and consistent visual rules |
| [`backend-api`](skills/backend-api/SKILL.md) | Designing, building, or reviewing an HTTP API |
| [`ai-integration`](skills/ai-integration/SKILL.md) | Adding an AI feature to a product responsibly |
| [`open-source-maintainer`](skills/open-source-maintainer/SKILL.md) | Preparing, releasing, or maintaining an open-source project |

See [skills/README.md](skills/README.md) for how to use them with your agent tooling. All skills in this repository are original writing for this project and are MIT-licensed like the rest of the code.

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
│   ├── research.md             # Landscape research and project rationale
│   └── preview.svg             # Original editor preview mock
├── skills/
│   ├── README.md               # How to use the Agent Skills
│   ├── frontend-design/SKILL.md
│   ├── design-system/SKILL.md
│   ├── backend-api/SKILL.md
│   ├── ai-integration/SKILL.md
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

- [ ] Multi-select and group/ungroup
- [ ] Alignment and distribution tools (left, centre, right, spacing)
- [ ] Snap guides while dragging and resizing
- [ ] Image elements with local file import
- [ ] More templates (presentation slide, YouTube thumbnail, business card)
- [ ] Copy/paste elements as Sketchlane JSON
- [ ] Component-like reusable element sets saved locally
- [ ] Optional PWA install for a true offline app experience
- [ ] Accessibility pass: full keyboard operation and screen-reader labels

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
