---
name: frontend-design
description: Use when designing or building a user interface — a screen, landing page, social post, or component — including creating and editing Sketchlane Studio JSON designs.
---

# Frontend Design

Design the interface around one job. A screen that tries to say everything
says nothing; decide what the person should understand or do in the first
five seconds, then make that the loudest thing on the canvas.

## When to use this skill

- Designing a mobile app screen, landing-page hero, dashboard, or social post.
- Turning a rough idea, brief, or screenshot description into a layout.
- Creating or editing a Sketchlane Studio design file (Sketchlane JSON).
- Reviewing an existing interface for hierarchy, spacing, and clarity.

## Workflow

1. **Name the job.** Write one sentence: who this is for, what they should
   do, and what success looks like. Every later decision answers to it.
2. **Pick the frame first.** Mobile screen 390 × 844, landing hero
   1440 × 900, square social post 1080 × 1080, story 1080 × 1920. Designing
   without a frame produces layouts that fit nothing.
3. **Sketch the hierarchy.** One headline, one supporting line, one primary
   action. Secondary content earns its place or gets cut.
4. **Lay out on a rhythm.** Use consistent margins (24–32 units on mobile)
   and spacing in multiples of 4 or 8. Align left edges to a small set of
   columns. Random numbers always look generated.
5. **Choose a small palette.** One background, one surface, one accent, one
   or two text colours. Reuse exact values everywhere; consistency is what
   makes a design feel like a system instead of a collage.
6. **Set type deliberately.** Two or three sizes maximum per screen: display,
   body, caption. Use weight and colour for hierarchy before reaching for
   another size.
7. **Build, then look.** Render or open the design, step back, and check:
   squint test (is the main message still clear?), thumb test (can the
   primary action be reached?), and stranger test (would a new person know
   what this is?).
8. **Hand over cleanly.** Name layers meaningfully, remove experiments, and
   state the frame size, palette, and type scale you used.

## Working with Sketchlane JSON

Sketchlane Studio designs are plain JSON: `"format": "sketchlane"`,
`"version": 1`, a `canvas` with a `background`, and a flat `elements` list.
Each element has `id`, `type` (`frame`, `rect`, `circle`, `line`, `text`),
`name`, `x`, `y`, `width`, `height`, `fill`, `stroke`, `strokeWidth`,
`opacity`, `radius`, `text`, `fontSize`, `fontWeight`, `visible`, and
`locked`. Follow `docs/design-format.md` in the Sketchlane Studio
repository for the full specification.

- Start with the `frame` element, then backgrounds, cards, and shapes, and
  put `text` last: elements render back-to-front in list order.
- Give text boxes generous width and height. Estimate average character
  width at roughly `fontSize × 0.6`, add padding, and allow headings to wrap.
- Use readable ids (`headline-1`, `primary-button`) and human layer names
  (`Headline`, `Primary button`). Keep ids stable when editing.
- When modifying an existing design, change only the fields the request
  touches. Never regenerate the whole file for a small edit.
- Validate before delivery: JSON parses, format and version are correct,
  ids are unique, every element carries every field, opacity is 0–1.
- Tell the human exactly how to use the result: import the `.json` file into
  Sketchlane Studio, then export SVG or PNG when ready.

## Checklist

- [ ] One clear job and one primary action per screen
- [ ] Frame size matches the real target device or platform
- [ ] Margins and spacing follow a consistent rhythm
- [ ] Palette is small and values are reused exactly
- [ ] Type scale has at most three sizes; hierarchy is obvious
- [ ] Text fits its box with room to wrap; nothing overlaps by accident
- [ ] Contrast is readable on the actual background colour
- [ ] Layers are named for the next human, not for the machine
- [ ] Design exports cleanly (JSON re-imports; SVG/PNG look right)

## Quality bar

A good result looks intentional at a glance: aligned edges, calm spacing, one
accent used sparingly, and copy that sounds like a person wrote it. If you
have to explain where to look first, the hierarchy has failed.

## Common mistakes

- **Everything bold, everything big.** Hierarchy needs contrast; if all of it
  shouts, none of it is heard.
- **Designing at the wrong size.** A beautiful 1440-wide hero squeezed into
  a phone frame is a broken design, not a responsive one.
- **Text boxes that clip.** The most common agent-made layout error. Measure,
  pad, and re-check after every copy change.
- **Five accent colours.** Pick one and let it mean "action" or "brand".
- **Placeholder copy that hides problems.** Real words have real lengths;
  design with them from the start.
- **Regenerating instead of editing.** It destroys the human's refinements
  and makes review impossible.
