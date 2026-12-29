# Tasks

## Commit 1 — UC-linked owner fixture and red tests

Boundary: verify the pre-created fixture and add the new scrape/inject tests only. No production code changes; tests 2.1 and 2.2 are expected red (`missing-author`) and stay red at the end of this commit — the scraper fix is Commit 2.

Suggested subject: `YRC-66: watch: add UC-linked owner fixture and failing scrape/inject tests`

### 1. Fixture for the UC-linked owner scenario

- [x] 1.1 Fixture `tests/content-scripts/_fixtures/watch-main/owner-channel-uc-link.html` is pre-created (modeled from the real YRC-66 snapshot during planning): visible `ytd-channel-name` whose anchor is `href="…/channel/UCQ5sNrm5r68EO9G02ZTLVRg"` with text `AIDA`, exactly one other `/@…` link (`href="…/@AIDAOFFICIAL1"` avatar anchor inside `ytd-video-owner-renderer`), `#primary-inner #title h1`, and the `#player-container ytd-player` inject target; DOM-only, no `ytInitialData` script — verify the file exists and `loadFixture('watch-main', 'owner-channel-uc-link')` (default watch URL, no override) exposes the watch-main marker `#primary-inner #title h1`

### 2. Failing tests first (red)

- [x] 2.1 Add scrape test in `tests/content-scripts/watch-main/watch-main.scrape.test.ts` loading the fixture from task 1.1 and expecting one author `{ alias: 'AIDAOFFICIAL1', name: 'AIDA' }` with the fixture's video id and non-empty title — verify it fails against current code with `reason: 'missing-author'` (red)
- [x] 2.2 Add inject test in `tests/content-scripts/watch-main/watch-main.inject.test.ts` loading that same fixture and expecting a `.rating-root` under the watch-main inject target with no inject-failure alert — verify it fails against current code (red)

## Commit 2 — Scraper fallback (green)

Boundary: production change in `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` only, per design decisions 2–3. Makes Commit 1's red tests pass; no new fixtures or tests in this commit.

Suggested subject: `YRC-66: watch: take author handle from owner avatar link when channel name lacks one`

### 3. Scraper fallback (green)

- [x] 3.1 Implement the fallback in `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts` per design decisions 2–3: after the channel-name anchor yields no alias, take the alias from the `a[href*="/@"]` inside the owner element (the avatar link) and the name from the channel-name anchor text — verify tests 2.1 and 2.2 now pass (green)

## Workflow follow-up

- Archive the change after apply is complete and the project's review requirements are satisfied (separate later step by default).
