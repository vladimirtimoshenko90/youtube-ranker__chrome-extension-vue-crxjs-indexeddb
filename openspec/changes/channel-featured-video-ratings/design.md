# Design

## Context

See proposal.md (YRC-53). The channel handler (`injectChannelVideos`) today iterates `yt-lockup-view-model` cards only; the featured video on channel Home lives in a separate `ytd-channel-video-player-renderer` (per the user-provided live snapshot `channel__featured-video.html`), so it never gets a rating widget. The snapshot shows:

- `ytd-channel-video-player-renderer` → `#player-container` (the player) and `#content` → `#metadata-container` → `yt-formatted-string#title` whose anchor carries `/watch?v=<id>` plus the video title text.
- The byline area (`ytd-video-meta-block` / `ytd-channel-name`) is hidden and empty in the snapshot (live trailer chrome); the featured scrape does not read the byline — author scenarios are out of scope for this change.
- The rest of the page contains the familiar channel lockup cards.

## Goals / Non-Goals

**Goals:**

- One channel-page pass that covers both locations (cards + featured video), reusing `injectRatings`, `injectFailureAlert`, and the existing scrape primitives.
- Failing-test-first (TDD) implementation order, verified green, sliced into semantic commits.

**Non-Goals:**

- Editable rating UI on the featured video; reliability fixes for card injection; any storage/SW/pages changes; any author identity for the featured video (author scenarios out of scope per user decision).

## Decisions

1. **Extend `injectChannelVideos` instead of adding a new surface handler.** The featured player sits on the same path the handler already polls for; `main.ts` needs no change. The handler keeps the card loop and gains a featured-video step (`scrapeChannelFeatured` + inject at the featured target). Alternative — a new `injectChannelFeatured()` entry in `main.ts` — rejected as a parallel polling path for the same page.
2. **Inject target is the featured video's metadata area (`#metadata-container`), not the player overlay.** The player container hosts the live/embedded player chrome (controls, gradients, z-index stacking), so overlaying it like card thumbnails is fragile; the metadata row next to the title is stable chrome and read-only. Alternative — overlay on `#player-container` for visual parity with cards — rejected for live-player interaction risk.
3. **Scrape is DOM-only, id + title from the title's `/watch?v=` anchor, reusing `videoInfoFromLink`.** The anchor href may be relative or absolute; the existing helper parses both. No author scraping: author scenarios are out of scope for this change (user decision during apply), so the featured scrape always returns an empty authors list — no `authorFromDom` on the byline, no `ytInitialData` fallback (the featured renderer is not lockup-shaped), and no alias derived from page chrome (e.g., the channel search form action). The widget renders video-only ratings.
4. **Fixture derives from the user's snapshot, truncated.** New scenario stem `featured-video` under `tests/content-scripts/_fixtures/channel/`: the `ytd-channel-video-player-renderer` (title anchor + metadata area; player internals stubbed) plus one representative lockup card, neutral National Geographic content, linked to `human-preview.css` like the other fixtures. `loadFixture` and `SURFACE_URLS`/`SURFACE_MARKERS` need no change (the channel surface entry already exists).
5. **Tests-only first commit, then code commits (test-first within each).** The chain opens with a tests-only commit: the featured fixture plus the new scrape and inject tests, with no production changes — `npm test` is deliberately red on featured tests at that point while all pre-existing tests stay green. Each later commit ships exactly the production code that turns one test group green: featured scrape first, then featured inject; the final commit lands everything green. Existing tests are not reworked.

## Risks / Trade-offs

- [Snapshot-derived selectors drift as YouTube rolls out changes] → Keep selectors centralized in the featured scrape/inject step; the polling loop plus the existing inject-failure alert behavior surfaces misses; fixture tests pin the current chrome.
- [Live trailer variant hides the byline, and the featured widget shows no author-average row] → Accepted: the scrape stays id + title only (author scenarios out of scope), so the widget is video-only; inventing an author alias would be worse.
- [Featured renderer absent on some channel tabs/layouts (non-Home tabs, channels without a featured video)] → The featured step no-ops when the renderer or its inject target is missing (no failure alert when the target is absent), matching the existing nested-target rule.

## Migration Plan

No storage or API changes — nothing to migrate. Rollback is reverting the content-script slice; the feature is additive per location.
