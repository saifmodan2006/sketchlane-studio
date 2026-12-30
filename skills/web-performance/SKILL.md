---
name: web-performance
description: Use when a site feels slow or fails Core Web Vitals — measuring LCP, INP, and CLS, and fixing images, JavaScript, fonts, and caching.
---

# Web Performance

"Feels slow" is not a diagnosis. Measure the three numbers users actually
feel — largest paint, tap responsiveness, layout shift — fix the worst one,
then measure again on a mid-range phone, not your laptop.

## When to use this skill

- A client site scores under 70 on mobile Lighthouse or loses visitors early.
- Hero images, carousels, or web fonts make the page jump while loading.
- Buttons feel laggy on Android phones even though desktop is fine.
- Before launch, when a performance budget must be agreed and enforced.

## Workflow

1. **Get field numbers first, lab numbers second.** Check CrUX / Search
   Console Core Web Vitals for real users; use Lighthouse (mobile, throttled)
   to reproduce. Targets: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at the 75th
   percentile. If field data is absent, say so — don't invent it.
2. **Find the LCP element by name.** In DevTools Performance or Lighthouse,
   identify the exact image or heading that is the largest paint. Optimising
   anything else before that element is decoration, not performance work.
3. **Fix the hero image properly.** Serve AVIF/WebP, width matched to display
   size via `srcset` (a 2400px image in a 400px slot wastes ~80% of bytes),
   `fetchpriority="high"`, never lazy-load it, and set width/height so space
   is reserved before it arrives.
4. **Lazy-load everything below the fold.** `loading="lazy"` on off-screen
   images and iframes, route-level code splitting so the homepage does not
   ship the admin panel's JavaScript. Aim: initial JS ≤ 170KB gzipped for a
   marketing page; every extra 100KB costs roughly a second on slow 4G.
5. **Audit third-party scripts like invoices.** Each chat widget, tag manager,
   and analytics tag lists its cost in the Network waterfall. If a script
   adds 300ms and nobody reads its dashboard, it goes — or loads on idle /
   first interaction instead of blocking first paint.
6. **Reserve space for anything that arrives late.** Ads, embeds, banners,
   and cookie bars get fixed-height containers. CLS above 0.1 usually traces
   to one late banner pushing text down just as the user taps a link.
7. **Load fonts without blocking text.** `font-display: swap`, subset to the
   weights actually used (two weights, not nine), self-host if licensing
   allows, and preload only the one font used above the fold.
8. **Make taps answer in under 200ms.** INP failures are usually long
   JavaScript tasks on click: break work over 50ms into chunks, move heavy
   filtering off the click handler, and show pressed/loading state instantly
   even if the result takes longer.
9. **Cache with intent.** Hashed static assets: `Cache-Control: public,
   max-age=31536000, immutable`. HTML: short or revalidated. API responses
   that repeat across users: CDN-cache with a stated TTL. No cache header
   means the browser guesses, and guesses wrong.
10. **Set a budget and enforce it in CI.** Fail the build if the homepage
    bundle grows past the agreed kilobytes or LCP regresses past 2.5s in a
    lab run. A budget nobody checks is a New Year resolution.

## Targets worth quoting to a client

```text
LCP  <= 2.5s   (75th percentile, mobile)
INP  <= 200ms  (75th percentile)
CLS  <= 0.1
Initial JS <= 170KB gzipped (marketing page)
Hero image <= 150KB at mobile display size
Total page weight <= 1.5MB on first load
```

## Checklist

- [ ] Field data (CrUX/Search Console) checked, or its absence stated
- [ ] LCP element identified by name and optimised first
- [ ] Hero image: modern format, `srcset`, high priority, dimensions set
- [ ] Below-fold images/iframes lazy; routes code-split
- [ ] Third-party scripts listed with cost; unused ones removed or deferred
- [ ] Late content (ads, banners, embeds) has reserved space; CLS ≤ 0.1
- [ ] Fonts subset, swapped, only above-fold font preloaded
- [ ] No click handler runs a task over 50ms without yielding
- [ ] Cache headers set deliberately for assets, HTML, and API responses
- [ ] Budget enforced in CI; before/after numbers recorded for the client

## Quality bar

On a mid-range Android over throttled 4G, the main content is readable
within 2.5 seconds, taps respond within 200ms, and nothing moves after it
appears. Report the before/after numbers, not adjectives.

## Common mistakes

- **Optimising the Lighthouse score, not the user.** Chasing 100 with tricks
  while the hero image is still 2MB. Fix LCP, INP, CLS in that order.
- **Lazy-loading the hero.** `loading="lazy"` on the LCP image delays the one
  paint that matters most. Eager + high priority above the fold.
- **Testing only on office Wi-Fi and a flagship laptop.** Your client's
  customers are on ₹15k phones and patchy data; throttle and emulate that.
- **Compressing images but shipping desktop sizes to mobile.** Format is
  half the win; correct dimensions via `srcset` are the other half.
- **Adding a preloader to hide slowness.** A spinner over a slow page is a
  slower page with extra steps. Ship less, sooner.
- **One-off fix, no budget.** Three months later a new widget undoes it all.
  CI budgets keep the win after handover.
