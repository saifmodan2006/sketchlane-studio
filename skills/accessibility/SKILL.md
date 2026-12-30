---
name: accessibility
description: Use when building or auditing a website or app for accessibility — keyboard access, screen readers, contrast, focus, and WCAG checks.
---

# Accessibility

Accessibility is whether a person using only a keyboard, a screen reader, or
200% zoom can finish the same task as everyone else — book, buy, submit.
It is testable in an afternoon; it is not a vibe.

## When to use this skill

- Building forms, checkout, booking, or login flows anyone must complete.
- A client asks for WCAG conformance, or a public-sector tender requires it.
- Auditing an existing site before a redesign or handover.
- A component (modal, menu, carousel, date picker) is being built from divs.

## Workflow

1. **Use native elements first.** `<button>` for actions, `<a href>` for
   navigation, `<label for>` for inputs, real headings in order. A div with
   a click handler has no keyboard support, no role, and no name — you will
   rebuild all three badly. Rule: if HTML has it, don't reinvent it.
2. **Walk the whole flow with Tab only.** Unplug the mouse mentally: every
   action reachable, order matches visual order, focus always visible
   (outline at least 2px, contrast ≥ 3:1 against the background). If you
   lose track of focus once, so does every keyboard user.
3. **Trap focus in modals, return it on close.** Opening a dialog moves focus
   inside, Tab cycles within it, Escape closes, and focus returns to the
   button that opened it. Skipping the return step dumps users at page top.
4. **Name everything interactive.** Icon-only buttons get `aria-label`
   ("Close menu", not "icon"). Images that inform get alt text describing
   the information; decorative images get `alt=""`. Links say where they go:
   "View pricing", never five links all reading "Click here".
5. **Meet contrast numbers, don't eyeball them.** Body text ≥ 4.5:1 against
   its background, large text (≥ 24px, or 19px bold) ≥ 3:1, focus indicators
   and essential icons ≥ 3:1. Light grey text on white is the most common
   client-site failure; check with a contrast tool before sign-off.
6. **Never use colour as the only signal.** Error fields get text ("Enter a
   valid email") plus colour; required fields say so in words; chart series
   get labels or patterns. Roughly 1 in 12 men has colour-vision deficiency.
7. **Write forms a screen reader can complete.** Labels visible and tied to
   inputs, errors announced and linked via `aria-describedby`, `autocomplete`
   attributes on name/email/phone/address, and no placeholder-as-label —
   placeholders vanish when typing and fail contrast by default.
8. **Respect motion and zoom settings.** Honour `prefers-reduced-motion` for
   carousels and parallax; layout must survive 200% zoom and 320px width
   without horizontal scrolling or clipped text. Test by zooming, not hoping.
9. **Test with a real screen reader for 20 minutes.** NVDA or JAWS on
   Windows, VoiceOver on Mac/iPhone, TalkBack on Android. Tab through the
   main flow and listen: are headings a sensible outline, do buttons announce
   their purpose, do errors get read out? Fix what you hear.
10. **Run automated checks, know their limits.** axe DevTools or Lighthouse
    catches roughly a third of issues (missing labels, contrast, duplicate
    ids). Zero automated errors is the floor, not the finish line.

## Quick audit script (30 minutes)

```text
1. Tab through homepage -> main task. Note invisible focus, traps, skips.
2. Zoom to 200%. Note overlap, clipping, horizontal scroll.
3. Run axe. Fix critical + serious before anything cosmetic.
4. Screen reader: headings list + buttons list. Do they make sense alone?
5. Check contrast of body text, links, placeholders, disabled states.
```

## Checklist

- [ ] Native buttons/links/labels/headings used; no clickable divs
- [ ] Full task completable by keyboard; focus visible everywhere
- [ ] Modals trap focus, close on Escape, return focus to opener
- [ ] Icon buttons labelled; informative images have alt, decorative alt=""
- [ ] Text contrast ≥ 4.5:1 (large ≥ 3:1); focus indicator ≥ 3:1
- [ ] Errors and required fields conveyed in text, not colour alone
- [ ] Form labels persistent, errors described, autocomplete set
- [ ] `prefers-reduced-motion` honoured; 200% zoom / 320px width usable
- [ ] One real screen-reader pass over the main flow completed
- [ ] axe/Lighthouse run; critical and serious issues fixed

## Quality bar

Target WCAG 2.2 AA for the main flows. A keyboard-only user and a screen
reader user can each complete the primary task — enquire, book, buy — without
asking anyone for help, and without guessing what a control does.

## Common mistakes

- **ARIA sprinkled on divs instead of native HTML.** `role="button"` without
  keyboard handlers is a lie told to assistive tech. First rule of ARIA:
  don't use it where HTML already works.
- **Removing focus outlines for looks.** `outline: none` with no replacement
  makes keyboard navigation invisible. Style the outline, don't delete it.
- **Alt text that repeats the caption or filename.** "IMG_2041.jpg" and
  "image of" prefixes waste the user's time; describe the information.
- **Placeholder as the only label.** It disappears on input, fails contrast,
  and many screen readers skip it. Visible labels, always.
- **Auto-playing carousels with no pause.** Moving content that can't be
  stopped fails WCAG and annoys everyone. Pause control or no auto-play.
- **"We'll add accessibility later."** Retrofitting focus management into a
  finished modal costs days; building it in costs an hour.
