# Sketchlane design format specification

The Sketchlane format is the open JSON format used by Sketchlane Studio. A design is a single JSON document that describes a canvas and a flat, ordered list of elements. It is designed to be:

- **Human-readable** — open it in any text editor and understand the design.
- **Agent-writable** — an AI agent or script can generate a valid design with no special library.
- **Version-control friendly** — stable field names and a flat element list keep Git diffs small and reviewable.
- **Portable** — export from Sketchlane Studio, store the file anywhere, and re-import it later.

- **Format name:** `sketchlane`
- **Current version:** `1`
- **File extension:** `.json` (a descriptive suffix such as `my-design.sketchlane.json` is recommended)
- **Encoding:** UTF-8 JSON

## Document structure

```json
{
  "format": "sketchlane",
  "version": 1,
  "name": "Untitled design",
  "canvas": {
    "background": "#0f172a"
  },
  "groups": {},
  "comments": [],
  "elements": []
}
```

### Top-level fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `format` | string | Yes | Always `"sketchlane"`. Readers must reject documents where this is missing or different. |
| `version` | number | Yes | Format version. This specification describes version `1`. |
| `name` | string | Yes | Human-readable design name, shown in the editor and used as a default export filename. |
| `canvas` | object | Yes | Canvas settings. See below. |
| `elements` | array | Yes | Ordered list of elements. Later elements render on top of earlier ones (painter's order), matching the layers panel from bottom to top. |
| `groups` | object | No | Map of group id to group name, e.g. `{"group-1": "Primary button"}` (added in editor v0.5.0). Elements join a group via their `groupId`. Older files without it have no groups. |
| `comments` | array | No | Comment pins (added in editor v0.5.0). Each pin is `{"id", "x", "y", "text", "resolved", "createdAt"}` in canvas coordinates. Pins are notes, not design: renderers must not draw them into PNG/SVG/PDF exports. Older files without it have no pins. |

### Canvas fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `background` | string | Yes | Canvas background colour as a CSS colour value, normally a hex string such as `"#0f172a"`. |

The canvas is conceptually unbounded: the editor provides pan and zoom, and frames define the exportable areas. Coordinates are in canvas units, which map 1:1 to CSS pixels at 100% zoom.

## Elements

Every element is an object with the same set of fields. Keeping one uniform shape — rather than a different schema per type — makes the format easy to generate, validate, and transform. Fields that do not apply to a type (for example `text` on a rectangle) are present with neutral values and ignored by the renderer.

```json
{
  "id": "rect-1",
  "type": "rect",
  "name": "Card",
  "x": 120,
  "y": 180,
  "width": 320,
  "height": 200,
  "fill": "#1e293b",
  "stroke": "#334155",
  "strokeWidth": 1,
  "opacity": 1,
  "radius": 16,
  "text": "",
  "fontSize": 16,
  "fontWeight": 400,
  "textAlign": "left",
  "visible": true,
  "locked": false
}
```

### Element fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | Yes | Unique within the document. Stable across edits where practical, so diffs and agent updates can target an element. Any non-empty string is valid; a readable prefix plus a counter (for example `"text-3"`) is recommended. |
| `type` | string | Yes | One of `frame`, `rect`, `circle`, `line`, `text`, `image`. |
| `name` | string | Yes | Layer name shown in the layers panel. |
| `x` | number | Yes | Left edge of the element's bounding box, in canvas units. May be negative. |
| `y` | number | Yes | Top edge of the element's bounding box, in canvas units. May be negative. |
| `width` | number | Yes | Bounding-box width in canvas units. Must be greater than `0` for `frame`, `rect`, `circle`, and `text`. For `line`, width is the horizontal extent and may be `0` for a vertical line. |
| `height` | number | Yes | Bounding-box height in canvas units. Must be greater than `0` for `frame`, `rect`, `circle`, and `text`. For `line`, height is the vertical extent and may be `0` for a horizontal line. |
| `fill` | string | Yes | Fill colour as a CSS colour value, normally hex such as `"#38bdf8"`. Use `"transparent"` for no fill. For `text`, this is the text colour. For `line`, fill is ignored. |
| `stroke` | string | Yes | Stroke (border) colour as a CSS colour value, or `"transparent"` for no stroke. For `line`, this is the line colour. |
| `strokeWidth` | number | Yes | Stroke thickness in canvas units. `0` means no visible stroke. |
| `opacity` | number | Yes | Element opacity from `0` (fully transparent) to `1` (fully opaque). |
| `radius` | number | Yes | Corner radius in canvas units for `frame` and `rect`. Ignored for other types; use `0`. |
| `text` | string | Yes | Text content for `text` elements. Use `""` for other types. Plain text only — no markup is interpreted. |
| `fontSize` | number | Yes | Font size in canvas units for `text` elements. Use a sensible default such as `16` for other types. |
| `fontWeight` | number | Yes | Font weight for `text` elements, using standard CSS numeric weights (`400` normal, `600` semibold, `700` bold). Use `400` for other types. |
| `textAlign` | string | No | `left`, `center`, or `right` for `text` elements (added in editor v0.4.0; older files without it render as `left`). |
| `groupId` | string | No | Id of the group this element belongs to, or `""` for none (added in editor v0.5.0). Grouped elements select and move together in the editor; rendering and export are unaffected. The group's display name lives in the top-level `groups` map. |
| `visible` | boolean | Yes | `false` hides the element on the canvas and in SVG/PNG export, while keeping it in the document and layers panel. |
| `locked` | boolean | Yes | `true` prevents selecting, moving, resizing, or deleting the element in the editor until it is unlocked. Locking does not affect rendering or export. |
| `src` | string | Yes (may be `""`) | For `image` elements, the picture as a `data:image/...` URL, embedded so the design file is self-contained. Use `""` for other types. Readers must ignore any `src` that is not a `data:image/` URL — a design must never load remote resources. The editor downscales imports larger than 1600px on the longest side before storing them. |

### Element types

| Type | Rendering | Notes |
| --- | --- | --- |
| `frame` | A rectangle that represents an artboard, screen, or post boundary. | Typically the first element(s) in a design. Templates start with a frame sized to the target, for example 390 × 844 for a mobile screen or 1080 × 1080 for a square social post. `radius` rounds its corners. |
| `rect` | A filled rectangle, optionally with stroke and rounded corners. | The workhorse for cards, buttons, bars, and backgrounds. |
| `circle` | An ellipse inscribed in the bounding box. | A square bounding box gives a circle; unequal width and height give an ellipse. |
| `line` | A straight line from the top-left (`x`, `y`) to the bottom-right (`x + width`, `y + height`) of the bounding box, drawn in `stroke` with thickness `strokeWidth`. | Use `width: 0` for a vertical divider and `height: 0` for a horizontal divider. |
| `image` | The `src` data-URL picture filling the bounding box (cropped to fill, like CSS `object-fit: cover`), clipped to `radius` rounded corners, with optional `stroke` border. | Added in editor 0.3.0 as a compatible addition to format version 1. `fill` is ignored (shown only as a placeholder when `src` is empty). Because the image travels inside the JSON, exported SVG/PNG are self-contained too. |
| `text` | Plain text laid out inside the bounding box, in `fill` colour at `fontSize` and `fontWeight`. | The bounding box should be wide and tall enough for the content; text that overflows may be clipped in export. Keep lines short and use separate elements for headings, body, and captions. |

## Complete example

A small mobile-screen design with a frame, a card, a button, and text:

```json
{
  "format": "sketchlane",
  "version": 1,
  "name": "Welcome screen",
  "canvas": {
    "background": "#020617"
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
      "fill": "#0f172a",
      "stroke": "#1e293b",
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
      "id": "text-1",
      "type": "text",
      "name": "Headline",
      "x": 112,
      "y": 140,
      "width": 326,
      "height": 88,
      "fill": "#f8fafc",
      "stroke": "transparent",
      "strokeWidth": 0,
      "opacity": 1,
      "radius": 0,
      "text": "Design in the fast lane",
      "fontSize": 34,
      "fontWeight": 700,
      "visible": true,
      "locked": false
    },
    {
      "id": "rect-1",
      "type": "rect",
      "name": "Card",
      "x": 112,
      "y": 280,
      "width": 326,
      "height": 160,
      "fill": "#1e293b",
      "stroke": "#334155",
      "strokeWidth": 1,
      "opacity": 1,
      "radius": 20,
      "text": "",
      "fontSize": 16,
      "fontWeight": 400,
      "visible": true,
      "locked": false
    },
    {
      "id": "circle-1",
      "type": "circle",
      "name": "Avatar",
      "x": 136,
      "y": 304,
      "width": 56,
      "height": 56,
      "fill": "#38bdf8",
      "stroke": "transparent",
      "strokeWidth": 0,
      "opacity": 1,
      "radius": 0,
      "text": "",
      "fontSize": 16,
      "fontWeight": 400,
      "visible": true,
      "locked": false
    },
    {
      "id": "rect-2",
      "type": "rect",
      "name": "Primary button",
      "x": 112,
      "y": 760,
      "width": 326,
      "height": 56,
      "fill": "#38bdf8",
      "stroke": "transparent",
      "strokeWidth": 0,
      "opacity": 1,
      "radius": 28,
      "text": "",
      "fontSize": 16,
      "fontWeight": 400,
      "visible": true,
      "locked": false
    },
    {
      "id": "text-2",
      "type": "text",
      "name": "Button label",
      "x": 112,
      "y": 774,
      "width": 326,
      "height": 28,
      "fill": "#082f49",
      "stroke": "transparent",
      "strokeWidth": 0,
      "opacity": 1,
      "radius": 0,
      "text": "Get started",
      "fontSize": 18,
      "fontWeight": 600,
      "visible": true,
      "locked": false
    },
    {
      "id": "line-1",
      "type": "line",
      "name": "Divider",
      "x": 112,
      "y": 720,
      "width": 326,
      "height": 0,
      "fill": "transparent",
      "stroke": "#334155",
      "strokeWidth": 1,
      "opacity": 1,
      "radius": 0,
      "text": "",
      "fontSize": 16,
      "fontWeight": 400,
      "visible": true,
      "locked": false
    }
  ]
}
```

## Rules for writers

A writer (the editor, a script, or an AI agent) producing a version 1 document must:

1. Set `format` to `"sketchlane"` and `version` to `1`.
2. Give every element a unique, non-empty `id`.
3. Include every element field listed above, with the correct JSON type, even when the field does not apply to that element type.
4. Order `elements` back-to-front: backgrounds and frames first, foreground text and controls last.
5. Use finite numbers only (no `NaN` or infinity — neither is valid JSON).
6. Keep `opacity` within `0` to `1`, `strokeWidth` and `radius` at `0` or above, and `fontWeight` to a standard CSS weight.
7. Use plain text in `text`. Do not embed HTML or scripts; readers treat the value as literal text.
8. For `image` elements, embed the picture as a `data:image/` URL in `src` (downscale very large images first — the editor caps imports at 1600px). Never reference remote image URLs.

## Rules for readers

A reader importing a Sketchlane document should:

1. Reject the file with a clear message if `format` is not `"sketchlane"`.
2. Check `version`. A reader that understands version 1 should import version 1 documents, and should warn — not silently corrupt — when given a higher version.
3. Ignore unknown fields, so newer minor additions do not break older readers.
4. Supply the neutral defaults from the field table for any missing element field, rather than failing the whole import for one incomplete element. The editor's own exports always include every field.
5. Skip or report elements with an unknown `type`, instead of crashing.
6. Never execute content from the file. `text` is data, not markup.

## Agent usage notes

The format is deliberately easy for AI agents to read and write. Guidance for agents generating or editing designs:

- **Start from a frame.** Choose the target size first (for example 390 × 844 mobile, 1440 × 900 landing hero, 1080 × 1080 social post), place the frame, then lay out elements inside it with consistent margins — 24 or 32 units is a good default.
- **Use a spacing rhythm.** Align `x` positions to a small set of columns and space elements in multiples of 4 or 8. Consistent numbers look designed; random numbers look generated.
- **Name layers meaningfully.** `"Headline"`, `"Primary button"`, and `"Card"` help the human who opens your file next. Avoid `"rect-17"` as a name even when it is fine as an `id`.
- **Keep text boxes generous.** Estimate roughly `fontSize × 0.6` per character for average text width, add padding, and give headings extra height for wrapping. Overlapping or clipped text is the most common agent-made layout error.
- **Use a small palette.** Pick one background, one surface, one accent, and one or two text colours, then reuse them exactly. Consistent hex values read as a design system.
- **Order matters.** Emit frames and backgrounds first and text last, or your headline will render underneath its card.
- **Edit, do not regenerate.** When modifying an existing design, preserve element `id` values and change only the fields the request touches. That keeps diffs reviewable.
- **Validate before handing over.** Confirm the JSON parses, `format` and `version` are correct, ids are unique, and every element has all fields. Then tell the human how to import the file into Sketchlane Studio.

The companion `frontend-design` Agent Skill in `skills/frontend-design/SKILL.md` turns this guidance into a step-by-step workflow.

## Versioning

- The `version` field is an integer. Version `1` is the initial release, dated 2026-12-30.
- **Compatible additions** (new optional fields that older readers can ignore) may be introduced without breaking version 1 readers, which must ignore unknown fields as specified above.
- **Breaking changes** — removing or renaming a field, changing a field's meaning, or changing rendering rules — require a new integer version and an update to this document and `CHANGELOG.md`.
- Readers should aim to import the current version and, where practical, the previous version, converting older documents in memory without modifying the user's file.

## Security note

A Sketchlane file is data. Importing one must never run code, load remote resources, or reveal information about the user's machine. Implementations should treat every string in the file as untrusted text and escape it appropriately when rendering to SVG, HTML, or any other output.
