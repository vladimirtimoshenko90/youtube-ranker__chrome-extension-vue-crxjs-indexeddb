# Proposal

## Why

On a channel's Home tab the large featured video at the top shows no rating badge, while the video cards further down the same page do (Jira **YRC-53**). Users cannot see how the featured video is rated without opening it. The live page snapshot (`channel__featured-video.html`) shows the featured player lives in a `ytd-channel-video-player-renderer`, which the current channel handler (`yt-lockup-view-model` cards only) does not cover.

## What Changes

- Extend the channel surface handler to also cover the featured-video location on channel pages: scrape the featured video (`ytd-channel-video-player-renderer`: video id + title from the title's `/watch?v=` link; no author identity — author scenarios are out of scope for this change) and mount the same read-only rating widget used on channel cards.
- Add a DOM fixture for the featured video (derived from the provided live snapshot, truncated to the relevant chrome) plus failing-first scrape and inject tests in the existing `tests/content-scripts/channel/` sets (TDD order).
- No storage, service-worker, or pages changes: the featured video reuses the existing channel rating widget and existing `serviceWorkerClient` message actions.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `surface-injection`: the channel surface gains a second injection location (featured video). Requirements change to cover scraping (video id and title only — no author identity) and injecting on the featured player in addition to channel lockup cards, with fixture checks. The featured step reuses the surface's existing inject-failure alert path (no new alert requirements).

## Out of Scope

- Editing ratings on non-watch surfaces (featured-video widget stays read-only, like channel cards).
- Reliability fixes to existing channel-card injection (tracked under YRC-41 stabilization work).
- Other not-yet-covered surfaces (channel search sub-page YRC-20, history YRC-28, playlist YRC-30).
- Any change to author keying or storage shape.
- Author scenarios for the featured video (byline alias, author-less handling): the featured scrape reads id and title only.
- Featured-specific inject-failure-alert tests: the featured step reuses the shared alert path covered by the surface-injection spec.

## Impact

- Primary layer: **content-scripts** (`src/content-scripts/surfaces/channel/`, `src/content-scripts/main.ts` unchanged — the existing channel path check already runs on channel pages).
- Tests: `tests/content-scripts/channel/`, fixture under `tests/content-scripts/_fixtures/channel/`.
- No API, dependency, or IndexedDB changes.
