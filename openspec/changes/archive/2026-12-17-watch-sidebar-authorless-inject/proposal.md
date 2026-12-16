# Proposal

## Why

**YRC-45**: watch-sidebar rating widgets never mount on live YouTube. Related/sidebar lockups expose channel **names** as plain text, not DOM `/@…` author links, so scrape returns null under the author-required rule. The sidebar happy-path fixture still invents a `/@` link, so unit tests stay green while production stays blank.

## What Changes

- Treat **watch-sidebar** as the sole exception: scrape video id + title only, always pass `authors: []`, and still mount the readonly video-rating widget.
- Do **not** attempt author extraction on watch-sidebar (no `/@` lookup, no invented aliases, no `ytInitialData` / Polymer `.data`).
- When scraped authors are empty, rating UI shows **video** state only (rated / not rated / stars); **author-average** UI is absent.
- Keep home, search, watch-main, and channel unchanged: no scrapable `/@` alias → no inject.
- Keep storage unchanged: `upsertVideoReview` still requires ≥1 author (sidebar stays readonly, so saves are not in play).
- Replace the watch-sidebar happy-path fixture with a realistic name-only related card (no `/@` author `<a>`).
- Update watch-sidebar scrape/inject tests: scrape succeeds with empty authors; inject mounts `.rating-root` with video UI and no author-rating rows.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Watch-sidebar happy-path scrape/inject no longer require a DOM `/@` author; fixture mirrors live name-only related lockups.
- `multi-author-ratings`: Carve out watch-sidebar author-less readonly inject; clarify that empty authors omit author-average UI; other surfaces keep the author-required mount rule; storage still rejects author-less saves.

## Impact

- **Primary layer:** `content-scripts` (watch-sidebar scrape/inject; shared inject/ratings UI behavior when `authors` is empty).
- **Secondary:** `infrastructure` shared `VideoRatings` (omit author-average block when authors list is empty — likely already true via empty `v-for`).
- **Tests:** `tests/content-scripts/watch-sidebar/*` and `tests/content-scripts/_fixtures/watch-sidebar/happy-path.html`.
- **Out of scope:** author-less inject on home/search/channel/watch-main; author-less **saves** / storage shape changes; scraping aliases from JSON / Polymer `.data`; making sidebar editable; inventing aliases from display names.
