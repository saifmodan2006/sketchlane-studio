# Landscape research: why Sketchlane Studio?

This note records the research behind Sketchlane Studio: what already exists in open-source design tooling, where the gaps are, and why a small, local-first, browser-based editor with an open JSON format and original Agent Skills is worth building.

It is a summary for contributors, not a review of every product. Tool capabilities change quickly; check each project directly before relying on a detail here.

## What people are looking for

Builders regularly search for open alternatives to established design products — the same pattern seen across office, photo, and UI tools. Two useful starting points for that landscape are an alternatives index for a newer design tool, https://www.ossalternatives.org/alternatives-to/paper , and a Figma-alternatives roundup, https://tryutils.com/alternatives/figma .

The recurring needs in those searches are consistent:

- Run in the browser or self-host, without a subscription seat.
- Keep files under your own control (local-first or self-hosted).
- Collaborate or at least share easily.
- Export to open, portable formats.
- Work well with developers and, increasingly, with AI agents.

## The landscape

| Project / category | License / model | What it is | Strengths | Limits for everyday screens and social posts |
| --- | --- | --- | --- | --- |
| Penpot | MPL-2.0, open source | Browser-based Figma alternative for UI design and prototyping | Full design-tool feature set, open standards (SVG/CSS), self-hosting, MCP support for agent workflows | Self-hosting means running a Docker fleet of services; powerful, but heavy when you only need one screen or post |
| OpenPencil | MIT, open source | Local-first design editor that works with `.fig` files | Local-first, familiar Figma-style workflow, file compatibility focus | Centred on an existing proprietary file format rather than a simple, agent-readable open format |
| Inkscape | GPL, open source | Desktop vector graphics editor | Mature, powerful vector illustration, print and SVG workflows | Desktop install; illustration-first rather than screen/post layout; steeper learning curve for quick mockups |
| Excalidraw | MIT, open source | Browser whiteboard with a hand-drawn style | Instant, friendly, excellent for diagrams and sketching ideas | Whiteboard aesthetic and toolset; not a precise UI/social layout editor with frames, properties, and design tokens |
| Browser photo editors (see below) | Mostly MIT / open source | Local-first Photoshop/Lightroom-style editors using WASM/WebGPU | Prove that serious creative tools can run fully locally in the browser | Photo editing, not UI design: no frames, layers-for-layout, templates, or design JSON |
| Agent Skills packs (see below) | Varies by pack | Reusable `SKILL.md` instructions that teach AI coding agents a workflow | Make agent output more consistent; easy to share and fork | General-purpose packs; few tie a skill to a concrete, open design format the agent can read and write |

### Penpot

Penpot is the closest established open-source answer to Figma in the browser: MPL-2.0 licensed, built on open standards, self-hostable, and adding MCP support so agents can work with designs. For a team that wants a full design platform under its own control, it is a serious option.

The trade-off is operational weight. Self-hosting Penpot means running several Docker services (application, database, cache, storage, and related pieces) and keeping them updated. That is reasonable for a design team; it is a lot of machinery for a freelancer who wants to mock up one app screen, or a student learning layout on a modest laptop.

### OpenPencil

OpenPencil takes a local-first approach and focuses on compatibility with `.fig` files. Local-first is exactly the right instinct — your files stay yours. The open question for a new project is the format itself: building on another product's file format inherits its complexity and constraints, whereas a small documented JSON format can be generated and inspected by scripts and agents with almost no tooling.

### Inkscape

Inkscape (GPL) is the long-standing open-source vector editor on the desktop. It is excellent for illustration, logos, and print-oriented SVG work. It is not trying to be a quick browser editor for app screens and social posts, and it requires a desktop install. Sketchlane does not compete with Inkscape's illustration depth; SVG export is the bridge between the two.

### Excalidraw

Excalidraw (MIT) proved how far a friendly browser canvas can go: open it and start sketching, with a distinctive hand-drawn style that makes diagrams feel low-pressure. That style is a feature for whiteboarding and a limit for client-facing UI mockups, where people usually want clean frames, exact sizes, typography controls, and a properties panel.

### Browser photo editors: local-first is proven

A recent wave of browser photo editors shows that heavy creative work can run locally with WASM and WebGPU — no uploads, no server round-trips:

- 35mm.photo — https://github.com/theanam/35mm.photo
- Patchy — https://github.com/SethRobinson/Patchy
- Pikado — https://github.com/Gitguy268/pikado
- OpenLight — a local-first browser photo editor in the same wave.

These are Photoshop/Lightroom-style tools for photos, not UI design tools. Their lesson for Sketchlane is architectural, not functional: users now expect creative tools to be instant, private, and local. A design editor for everyday screens should meet that expectation with far less machinery than a photo pipeline needs.

### Agent Skills packs

Alongside the editors, reusable Agent Skills — `SKILL.md` files with YAML frontmatter that an AI coding agent loads for a task — have become a standard way to share workflows. Examples of the pattern include the `frontend-design` skill in anthropics/skills, the vercel-labs/agent-skills collection, and community collections such as developer-agent-skills. Two useful surveys of the space are https://www.buildloom.tech/blog/top-trending-web-dev-agent-skills/ and https://github.com/iurysza/agent-skills .

The pattern is strong, but most packs are general-purpose: they tell an agent how to approach frontend design in the abstract. Few connect the skill to a concrete artifact format the agent can produce and a human can open, edit visually, and hand back. That loop — agent writes JSON, human refines it in an editor, agent reads it again — is where a design tool and a skill pack reinforce each other.

### A note on naming

The obvious name for a project like this was already taken: OpenCanvas exists at https://www.opencanvasstudio.com/ . Rather than add confusion, this project is called **Sketchlane Studio** — sketching in the fast lane, for the everyday design jobs that should take minutes, not a platform migration.

## Gaps in the landscape

1. **The five-minute job is underserved.** Full platforms (Penpot) and desktop suites (Inkscape) are powerful but heavy. Whiteboards (Excalidraw) are light but imprecise. There is room for a precise, clean, browser editor that opens instantly.
2. **Zero-install, zero-server is rare for UI design.** Photo editors proved local-first browser tools work. UI editors mostly assume an account, a cloud, or a self-hosted fleet.
3. **Formats are not agent-friendly.** Proprietary or complex file formats are hard for scripts and AI agents to generate correctly. A small, documented JSON format is trivial to produce, diff, and review in Git.
4. **Skills and tools are disconnected.** Agent Skills teach workflows; editors hold the artifact. Shipping both together, with the skill explicitly reading and writing the editor's format, closes the loop.
5. **Forkability matters.** A vanilla HTML/CSS/JavaScript codebase with no build step is something a student or freelancer can read end-to-end, adapt for a client, and host anywhere static files are served.

## Why Sketchlane Studio

Sketchlane Studio is a deliberate answer to those gaps:

- **Lightweight and local-first.** Vanilla HTML, CSS, and JavaScript. No build step, no CDN, no account, no server. Open `index.html` or serve the folder; publish on GitHub Pages as-is; keep working offline.
- **Made for everyday screens and social posts.** Frames, rectangles, circles, lines, and text; layers with reorder, visibility, lock, and rename; a properties panel for fill, stroke, opacity, radius, typography, and exact geometry; templates for a mobile app screen, a landing hero, and an Instagram post.
- **Private by design.** Autosave uses `localStorage`. Export is JSON, SVG, or PNG to your own machine. Nothing is uploaded.
- **An open, agent-readable format.** `"format": "sketchlane"`, version 1: one JSON document with a canvas and a flat list of elements, specified in `docs/design-format.md`. An agent can generate a design, a human can refine it visually, and either can diff it in version control.
- **Original Agent Skills included.** Five `SKILL.md` skills — frontend design, design systems, backend APIs, AI integration, and open-source maintenance — written for this project, with the frontend-design skill explicitly covering Sketchlane JSON.
- **MIT-licensed and easy to learn from.** Small enough to read, fork, and adapt for a portfolio, a client, or a classroom.

Sketchlane will not replace Penpot for a design team, Inkscape for illustration, or Excalidraw for whiteboarding. It aims to be the tool you reach for when the job is one clean screen or post, right now, with no setup — and the format and skills that let an AI agent help you make it.

## Sources

Only the following sources are cited in this document:

- https://www.ossalternatives.org/alternatives-to/paper
- https://tryutils.com/alternatives/figma
- https://www.opencanvasstudio.com/
- https://github.com/theanam/35mm.photo
- https://github.com/SethRobinson/Patchy
- https://github.com/Gitguy268/pikado
- https://www.buildloom.tech/blog/top-trending-web-dev-agent-skills/
- https://github.com/iurysza/agent-skills

Project characterisations above (Penpot, OpenPencil, Inkscape, Excalidraw, OpenLight, and the named Agent Skills packs) are summarised from general knowledge of those projects for orientation; verify current licensing and features with each project before making decisions based on them.
