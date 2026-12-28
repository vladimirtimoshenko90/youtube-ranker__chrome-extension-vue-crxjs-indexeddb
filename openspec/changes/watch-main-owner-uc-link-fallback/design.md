# Design

## Context

See proposal.md — Why. Today `scrapeAuthors()` in `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` probes only the anchor inside `ytd-channel-name`. On the real bug page that anchor is `/channel/UCQ5sNrm5r68EO9G02ZTLVRg` while the owner's handle sits on the avatar anchor (`href="/@AIDAOFFICIAL1"`) in the same `ytd-video-owner-renderer`. `authorFromDom` correctly rejects `UC…` but has no second probe, so the scrape returns `missing-author`.

## Goals / Non-Goals

**Goals:**

- Resolve the single-owner author when the channel-name link lacks a `/@…` handle, using the owner chrome's avatar link.
- Zero behavior change for every other surface and for pages whose channel-name link already has a handle.
- Test-first: failing fixture tests exist before the scraper change.

**Non-Goals:**

- Using `UC…` channel ids as author identity or changing storage keying (AuthorReview stays keyed by handle alias; no migration).
- The `ytInitialData` fallback for single-owner pages (deferred by decision — DOM-first fix already covers the observed shape and works after SPA navigation).
- Any change to other surfaces (home, search, channel cards, watch sidebar) or shared `scrape.util.ts`.

## Decisions

1. **Local change in `scrape.watchMain.ts`, not in shared `scrape.util.ts`.** `authorFromDom` is used by four surfaces; modifying it risks regressions elsewhere, and the fallback needs alias and name from *different* elements, which `authorFromDom`'s one-link contract does not express. Alternative considered: adding a fallback-element parameter to `authorFromDom` — rejected for the shared blast radius.
2. **Decouple alias and name in the fallback.** Alias: the single `a[href*="/@"]` inside the owner element (`ytd-video-owner-renderer`, falling back to `#owner` as the existing code does). Name: the channel-name anchor's text (e.g. "AIDA") — not the whole `ytd-channel-name` textContent (it includes tooltip text) and not the avatar anchor (its text is empty).
3. **Probe order preserves current behavior.** Channel-name link first, exactly as today; the avatar fallback runs only when that yields no alias. All existing fixtures take the unchanged path.
4. **Exactly-one guard.** The avatar fallback applies only when the owner chrome contains exactly one `/@…` link. With zero or multiple, the scrape keeps returning `missing-author` as today — multiple handles would mean collab-shaped chrome where picking one link could silently attribute the video to one collaborator.
5. **DOM-first, no script dependency.** The fallback reads live DOM, so it works after client-side navigation, where the `ytInitialData` script tag stays stale (its `currentVideoEndpoint` guard rejects mismatched video ids). This is also why the `ytInitialData` route was not chosen as the primary fix.
6. **Fixture pre-created during planning** (the reported page's context would be lost otherwise). `tests/content-scripts/_fixtures/watch-main/owner-channel-uc-link.html`: owner chrome with UC-linked channel name + single avatar `/@` link, `#primary-inner #title h1`, and the inject target — DOM-only, no `ytInitialData` script (consistent with the SPA-shaped reality and the happy-path fixture convention). The video title in the fixture is a neutral stand-in; channel name, handle, and UC id are from the real snapshot.

## Risks / Trade-offs

- [Avatar `/@` link could belong to a different channel than the name link] → Mitigation: exactly-one guard plus name from channel-name text. On the observed page both come from the same owner renderer. Residual risk: a wrong alias on a page shape not yet seen; accepted over always failing.
- [YouTube changes the owner chrome again] → Mitigation: the change extends the existing per-surface handler pattern (no parallel abstraction) and the new fixture pins this shape in tests.
- [Visible channel-name plus avatar-stack (collab) shape would still fail] → By design (guard decision 4); collab chrome normally hides the channel-name and already routes to the `ytInitialData` path.
