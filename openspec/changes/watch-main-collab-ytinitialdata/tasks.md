# Tasks

Apply in order. Each `##` section is one git commit boundary (no commit checkboxes — operator commits after the section’s tasks are done).

Suggested subjects (no YRC key — no open ticket):

- Commit 1: `tests: make watch-main multi-author fixture match live collab DOM`
- Commit 2: `content-scripts: restore watch-main collab authors from ytInitialData`
- Commit 3: `tests: cover watch-main collab scrape/inject with honest fixture`

After Commit 1, multi-author watch-main tests are expected **red** until Commit 2–3 land. Do not treat apply as finished while they stay red.

## 1. Honest collab fixture (expect red)

- [x] 1.1 Rewrite `tests/content-scripts/_fixtures/watch-main/multi-author.html` so owner chrome matches live collab: hidden/empty `ytd-channel-name`, attributed owner label as non-href `role="button"`, no `a[href*="/@"]` under owner/renderer, title + `#player-container ytd-player` kept; verify `document.querySelector('#owner a[href*="/@"], ytd-video-owner-renderer a[href*="/@"]')` is null after `loadFixture('watch-main', 'multi-author')`
- [x] 1.2 Update fixture header comment and `loadFixture.ts` docs so multi-author is allowed to carry watch-shaped `ytInitialData` for authors (happy-path stays DOM-only); verify comments no longer claim all fixtures are DOM-only for authors
- [x] 1.3 Run watch-main scrape + inject suites and confirm the multi-author cases **fail** (scrape null / no `.rating-root`) while happy-path still passes

## 2. Watch-main ytInitialData collab scrape

- [ ] 2.1 Export (or otherwise wire) `parseYtInitialDataScript` + `watchAuthorsFromYtInitialData` from `ytInitialData.util.ts` for watch-main use; harden walking so the richest collab `listItems` alias set wins (prefer ≥2 over a singleton); verify a focused unit/fixture assertion returns both aliases when two list items exist and does not use `UC…` as alias
- [ ] 2.2 Update `scrapeWatchMain` / `scrapeAuthors` to classify owner chrome first: collab-shaped (`ytd-channel-name` missing or `hidden`) → authors only from watch-shaped `ytInitialData` collab listItems for current `v=`; single-author → authors only from owner DOM `/@…`; still return `null` when the chosen path yields no authors; verify happy-path (single) still uses DOM only and never reads collab JSON for authors
- [ ] 2.3 Embed minimal watch-shaped `ytInitialData` in the multi-author fixture (`currentVideoEndpoint` + owner dialog `listItems` for `NationalGeographic` and `NatGeoAnimals`); verify `scrapeWatchMain()` after `loadFixture('watch-main', 'multi-author')` returns ≥2 distinct aliases including those two

## 3. Inject + suite green

- [ ] 3.1 Keep / adjust watch-main multi-author scrape test for ≥2 aliases from the honest fixture (no invented owner `/@` links); verify scrape test passes
- [ ] 3.2 Keep / adjust watch-main multi-author inject test so `.rating-root` mounts under `#player-container ytd-player` after scrape succeeds; verify inject test passes
- [ ] 3.3 Run full `npm test` and verify the suite is green (happy-path, multi-author, other surfaces unchanged)

## Workflow follow-up

- Archive the change after apply is complete and review is satisfied.
- Spec sync for `multi-author-ratings` and `surface-injection` happens at archive as usual.
