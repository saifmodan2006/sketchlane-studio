# Sketchlane Studio — design system

The v0.4.0 editor chrome was rebuilt from first principles after studying how
mature canvas editors organise themselves. Only general principles were taken
from that research — every token, icon, and layout below is original to
Sketchlane.

## Principles borrowed (patterns, not pixels)

- **Canvas is the product** (Figma / Penpot): quiet, low-contrast chrome
  around a neutral canvas so the design itself carries the colour. Layers on
  the left, inspector on the right, creation tools in a slim rail — the layout
  design-tool users already have in muscle memory.
- **Hierarchy through weight and opacity, not hue** (Linear): near-monochrome
  slate UI, one accent colour reserved for selection, focus, and the single
  primary action (Export). Everything else recedes.
- **Compact, keyboard-first controls** (Raycast / Linear): 4px spacing grid,
  single-key tool shortcuts shown in tooltips and a shortcuts dialog, `Esc`
  dismisses every overlay, shortcut hints teach themselves.
- **Dense but breathable**: panels pack real controls, but grouping comes from
  whitespace and hairline dividers, not boxes inside boxes.
- **State is always visible**: hover, active tool, selected layer, locked /
  hidden layer, autosaved — each has one clear, consistent treatment. Row
  actions (eye, lock, reorder) appear on hover so lists stay calm at rest;
  a lock or hidden-eye stays visible when it is actually in effect.
- **Progressive disclosure**: templates live in a visual gallery, export
  options in a menu, shortcuts in a dialog — the header keeps only what is
  used every minute.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#eef1f6` | canvas surround |
| `--panel` | `#ffffff` | header, rails, panels |
| `--panel-2` | `#f6f8fb` | inset surfaces, inputs |
| `--line` | `#e2e8f0` | hairline borders |
| `--ink` | `#0f172a` | primary text |
| `--muted` | `#64748b` | secondary text, icons at rest |
| `--faint` | `#94a3b8` | tertiary text, placeholders |
| `--accent` | `#0284c7` | selection, focus, primary action |
| `--accent-soft` | `#e0f2fe` | selected rows, active tool wash |
| `--amber` | `#f59e0b` | brand punctuation only |
| `--danger` | `#dc2626` | destructive actions |
| `--snap` | `#e11d78` | snap guides (never used elsewhere) |
| radius | 6 / 8 / 12px | inputs / buttons / cards & dialogs |
| shadow | layered, slate-tinted | menus, dialogs, frame on canvas |

## Type

One family (system sans, Inter when present — no webfont download, keeping the
offline promise). Scale: 11px panel labels (uppercase, tracked), 12px hints,
13px UI body, 14px document name. Numeric fields use tabular figures.
Hierarchy is weight + colour, never extra sizes inside panels.

## Spacing & density

4px base grid. Header 52px, status bar 30px, tool rail 56px with 40px
buttons, layers panel 232px, properties 288px. Layer rows 30px, inputs 30px,
panel padding 14px, section gap 18px. Touch targets grow on small screens.

## Icons

A single inline SVG sprite drawn for this project: 24px grid, 1.5px stroke,
round caps and joins, `currentColor`. No emoji, no icon font, no external
assets — icons inherit the state colour of their control.

## States

- Hover: `--panel-2` wash; Active tool / selected layer: `--accent-soft`
  wash + accent text; Focus: 2px accent ring, always visible for keyboard.
- Disabled: 40% opacity, no pointer events.
- Toasts confirm completed actions (export, template load); the status bar
  carries the persistent message. Snap guides are the only magenta in the app.

## Responsive

Below 1024px the properties panel overlays; below 760px both panels become
slide-over sheets toggled from the header, the tool rail becomes a bottom bar,
and the canvas keeps the full viewport. Presentation mode hides all chrome at
any size (`Esc` to exit).
