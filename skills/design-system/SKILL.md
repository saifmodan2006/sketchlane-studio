---
name: design-system
description: Use when defining or applying design tokens, reusable components, and consistent visual rules across screens, products, or a team.
---

# Design System

A design system is a set of decisions made once, so every screen after it is
faster and more consistent. Build the smallest system that removes real
arguments: colour, type, spacing, radius, and the handful of components
every screen needs.

## When to use this skill

- Starting a product that will grow beyond one or two screens.
- Unifying inconsistent screens, templates, or marketing pages.
- Defining tokens for a codebase, a Sketchlane template set, or a client.
- Reviewing whether a new component belongs in the system or the page.

## Workflow

1. **Audit before inventing.** Collect the colours, sizes, and spacings
   already in use. The system should mostly name what works, not replace it.
2. **Define colour roles, not just colours.** Background, surface, border,
   text primary, text secondary, accent, success, warning, danger. A role
   survives a rebrand; a raw hex value in forty files does not.
3. **Set a type scale.** Choose a base size (usually 16) and a small ladder,
   for example 12, 14, 16, 20, 24, 32, 40. Pair each step with a weight and
   line-height. Fewer steps, used consistently, beat a perfect ratio.
4. **Fix spacing and radius scales.** Spacing in multiples of 4 (4, 8, 12,
   16, 24, 32, 48, 64) and two or three radii (small, medium, pill) cover
   nearly every layout. Ban one-off values unless the design truly needs one.
5. **Build core components.** Button (primary, secondary, ghost), input,
   card, badge, and navigation first. Define each component's states:
   default, hover, focus, active, disabled, and loading where relevant.
6. **Write usage rules in plain language.** "One primary button per screen."
   "Accent means action; do not decorate with it." Rules people can quote
   in review are worth more than a component library nobody opens.
7. **Document with examples.** Every token and component gets a live or
   pictured example plus a do/don't pair. If it is not documented, it will
   be reinvented.
8. **Version and evolve.** Treat tokens like an API: additions are safe,
   renames and value changes are breaking. Note changes in a changelog.

## Token naming

Name tokens by role and step, never by appearance alone:

- Colour: `color.bg`, `color.surface`, `color.text.primary`,
  `color.text.secondary`, `color.accent`, `color.border`
- Type: `font.size.body`, `font.size.title`, `font.weight.bold`
- Space: `space.2`, `space.4`, `space.6` (each step = 4 units × step)
- Radius: `radius.sm`, `radius.md`, `radius.pill`

In Sketchlane JSON, apply the same values exactly across elements — the same
hex for every card, the same radius for every button — so a set of templates
reads as one product.

## Checklist

- [ ] Colour roles defined, with readable contrast on real backgrounds
- [ ] Type scale has a base size, a short ladder, weights, line-heights
- [ ] Spacing and radius scales are small and actually followed
- [ ] Core components cover their interactive states, including focus
- [ ] Usage rules are written as short, quotable sentences
- [ ] Every token and component has an example and a do/don't
- [ ] Dark and light surfaces are both considered, even if one ships first
- [ ] Changes are versioned and recorded in a changelog

## Quality bar

A new screen built from the system should look like it belongs before anyone
polishes it. If two designers (or an agent and a human) produce visibly
different buttons from the same system, the system is not finished.

## Common mistakes

- **Building the system before the product.** Tokens extracted from real
  screens age well; tokens invented in a vacuum get ignored.
- **Naming by appearance.** `blue-500` tells you nothing when the brand
  changes; `color.accent` still does.
- **Too many steps.** Twelve greys and nine font sizes guarantee
  inconsistency. Constraint is the feature.
- **Components without states.** A button with no focus or disabled state
  will be improvised badly under deadline pressure.
- **Documentation nobody can find.** Put examples where builders already
  look, and keep them next to the code or templates they describe.
- **Silent breaking changes.** Renaming a token without a note breaks every
  screen that trusted it.
