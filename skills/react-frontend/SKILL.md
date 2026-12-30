---
name: react-frontend
description: Use when building or reviewing a React app — component structure, state placement, data fetching, forms, and rendering performance.
---

# React Frontend

React apps rot in predictable places: state copied into three components,
effects that fetch and transform and subscribe at once, and props drilled
through six layers. Fix the state map first and most bugs never appear.

## When to use this skill

- Starting a client dashboard, booking flow, or admin panel in React.
- A component file has passed 300 lines or re-renders on every keystroke.
- Deciding between local state, context, a store, or a server-cache library.
- Reviewing a pull request where `useEffect` does most of the work.

## Workflow

1. **Draw the state map before components.** List every piece of state and
   label it: server data, URL state, form draft, or ephemeral UI. If two
   components need it, lift it to their nearest common parent — no higher.
2. **Keep server data out of `useState`.** If data comes from an API, use a
   query cache (TanStack Query, SWR, or your framework's loader) so caching,
   refetching, and stale states are handled once. Hand-rolled fetch-in-effect
   in 5 components means 5 different loading bugs.
3. **Put shareable state in the URL.** Filters, tabs, page number, and search
   text belong in search params: a client can paste the link to a colleague
   and see the same screen. If refreshing loses it, it was URL state.
4. **Split by change reason, not by size alone.** A 250-line form that changes
   together beats five 50-line files passing 12 props each. Extract when a
   piece has its own state, is reused twice, or is tested alone.
5. **Derive, don't duplicate.** If a value can be computed from props or state
   during render, compute it. Storing `filteredList` alongside `list` and
   `query` guarantees they drift; `useMemo` only if profiling shows a cost.
6. **Treat effects as synchronisation, not logic.** An effect should sync
   React with something outside it: a subscription, a timer, the document
   title. If an effect only sets state from other state, delete it and derive.
7. **Design the four states of every screen.** Loading (skeleton matching the
   final layout, not a spinner), empty (explain + one action), error (retry
   button, not a toast that vanishes), and success. Freelance demos fail
   review on empty states more than on any visual detail.
8. **Forms: uncontrolled until proven otherwise.** Read values on submit for
   simple forms; go controlled only for live validation, dependent fields, or
   character counts. Validate on blur, re-validate on change after first error.
9. **Measure before memoising.** `React.memo`, `useCallback`, and `useMemo`
   without a profile add code and stale-closure risk. Open the Profiler,
   record the slow interaction, fix the component that renders 200 rows.
10. **Type the boundaries.** Props, API responses, and form payloads get
    explicit types; `any` at an API boundary becomes a runtime crash in a
    client's browser. Validate untrusted JSON once, at the fetch layer.

## State placement decision

```text
Only this component cares?        -> useState
Refresh / share link must keep it? -> URL search params
Comes from the server?             -> query cache, never copied to state
Many distant components, rarely
  changes (theme, current user)?   -> context
Many components, changes often
  (cart, editor canvas)?           -> small store (e.g. Zustand)
```

```tsx
// Derived, not duplicated:
const visible = items.filter((i) => i.name.includes(query));
```

## Checklist

- [ ] Every state value labelled server / URL / form / UI, owned once
- [ ] No API response copied into `useState`; query cache handles staleness
- [ ] Filters, tabs, and pagination survive refresh via the URL
- [ ] No effect whose only job is setting state from other state
- [ ] Loading, empty, error, and success states all designed and tested
- [ ] Lists over ~100 rows are paginated or virtualised, keys are stable ids
- [ ] Forms validate on blur, show errors next to fields, disable on submit
- [ ] Profiler checked before any memoisation was added
- [ ] Props and API payloads typed; no `any` crossing a network boundary
- [ ] Keyboard path works: tab order, visible focus, Escape closes dialogs

## Quality bar

A second developer can point at any value on screen and say where it lives
and what updates it, in under a minute. Refreshing mid-task loses nothing
the user typed into filters or forms they were promised would persist.

## Common mistakes

- **Fetch-in-effect everywhere.** No cache, no dedupe, race conditions when
  filters change fast. Use a query layer or framework loader.
- **Index as key in editable lists.** Deleting row 2 makes row 3 inherit its
  input state. Keys must be the record's stable id.
- **Context for fast-changing state.** Every consumer re-renders on each
  keystroke. Split contexts by change frequency or use a selector store.
- **Spinner as the only loading state.** Layout jumps when content lands;
  skeletons sized like the real content prevent the shift.
- **Premature component libraries.** Abstracting a button used once, with 9
  variant props, before a second screen exists. Wait for the third use.
- **Testing implementation, not behaviour.** Assert what the user sees after
  clicking Save, not that a hook was called twice.
