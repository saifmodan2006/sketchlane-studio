---
name: mobile-app
description: Use when planning, building, or shipping a mobile app — choosing native vs cross-platform, offline behaviour, performance, and store release.
---

# Mobile App

A mobile app lives on a ₹15k phone, on patchy data, with 4% battery and a
user who will uninstall after one frozen screen. Design for that phone and
that moment, and the flagship experience takes care of itself.

## When to use this skill

- A client asks for "an app" and you must scope native, cross-platform, or PWA.
- Building login, payments, push notifications, or offline mode for mobile.
- An app is slow to start, janky in lists, or crashing on low-end Android.
- Preparing a Play Store / App Store release and its review requirements.

## Workflow

1. **Challenge the app assumption first.** If the job is content, booking, or
   a catalogue, a fast mobile website or PWA may serve users better at a
   third of the cost. Choose a native/cross-platform app when you need push,
   offline data, camera/GPS depth, or store presence the client will market.
2. **Pick the stack by team, not hype.** One developer shipping iOS + Android:
   Flutter or React Native. Deep platform features or heavy graphics: native.
   If the client has no budget for two codebases, say so in the quote —
   maintaining both is roughly 1.6x, not 2x, but it is never 1x.
3. **Design for interruption.** Calls, tunnels, app-switching, and OS kills
   happen mid-form. Persist drafts locally on every change, restore scroll
   and navigation state, and make every submit safe to retry after a drop.
4. **Offline is a feature with a spec, not a hope.** Decide per screen: read
   from cache, queue writes for sync, or block with a clear message. Show
   sync state ("Saved on phone, will upload when online") — silent data loss
   is the fastest way to lose a client's trust and a 1-star review.
5. **Budget startup and list performance.** Cold start to interactive under
   ~2.5s on a mid-range Android; defer analytics and non-essential SDKs until
   after first frame. Lists over ~50 items recycle rows (FlatList /
   ListView.builder), images are thumbnailed server-side, never full-size.
6. **Handle permissions at the moment of need.** Ask for camera when the user
   taps "Scan", not on first launch; explain why in one line before the OS
   prompt. Apps that ask for everything upfront get denied everything.
7. **Make touch targets and text forgiving.** Targets at least 44x44pt
   (iOS) / 48x48dp (Android), body text ≥ 16sp, support system font scaling
   without clipping. Test on the smallest screen the client’s users own.
8. **Plan push like a product, not a blast.** Permission prompt after the
   user sees value, deep links that open the exact screen, frequency cap,
   and a server-side kill switch. One irrelevant broadcast can halve opt-ins.
9. **Instrument crashes before launch.** Crash reporting (e.g. Sentry,
   Crashlytics) with release versioning from the first beta build. Target:
   crash-free sessions ≥ 99.5%. You cannot fix the crash you never saw.
10. **Release in stages, with a rollback story.** Internal track → closed
    beta (10-50 real users) → staged rollout 10% → 50% → 100%, watching
    crash rate at each step. Keep the previous build's API compatible for at
    least one release; users update slowly.

## Stack decision, in one table

```text
Content / booking / catalogue only     -> responsive web or PWA
One dev, iOS + Android, standard UI    -> Flutter or React Native
Heavy camera / AR / background work    -> native (Kotlin / Swift)
Existing React web team + codebase     -> React Native reuses skills
Client insists on both stores, tiny
  budget, no offline need              -> PWA wrapped, limits stated in writing
```

## Checklist

- [ ] App vs PWA decision justified in writing, with maintenance cost stated
- [ ] Drafts and navigation survive app kill, call interruption, and reboot
- [ ] Offline behaviour specified per screen; sync state visible to user
- [ ] Cold start ≤ ~2.5s on mid-range Android; lists recycle, images sized
- [ ] Permissions requested in context, with a one-line reason first
- [ ] Touch targets ≥ 44pt/48dp; text scales with system settings
- [ ] Push: value-first prompt, deep links, frequency cap, kill switch
- [ ] Crash reporting live from first beta; crash-free ≥ 99.5% tracked
- [ ] Store assets, privacy labels, and data-safety forms prepared early
- [ ] Staged rollout plan with API compatibility for the previous version

## Quality bar

On a mid-range Android with flaky data, a first-time user completes the main
task — order, book, check in — without a freeze, a lost form, or a permission
wall, and the developer can see every crash that did happen, by version.

## Common mistakes

- **Building the app before validating the need.** Two store listings, review
  cycles, and update lag for what a mobile site would have done. Scope first.
- **Assuming always-online.** The first metro ride or village visit breaks
  every screen. Cache reads, queue writes, show sync state.
- **Testing only on the developer's flagship.** Jank and out-of-memory kills
  appear on 3GB-RAM phones your users actually carry. Keep one for testing.
- **Permission prompts on launch.** Denied once, often denied forever on iOS.
  Ask in context, after explaining the benefit.
- **Breaking old versions with a new API.** Half your users are two versions
  behind. Version the API or keep fields backward-compatible.
- **Submitting to stores the night before launch.** First reviews take days
  and rejections need fixes. Submit a week early, launch when approved.
