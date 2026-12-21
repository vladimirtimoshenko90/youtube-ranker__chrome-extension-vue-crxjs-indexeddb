# Tasks

Apply in order (**TDD**: red → green). Each `##` section is a commit boundary.

## 1. Red — fixture + failing tests first

- [x] 1.1 Add `tests/content-scripts/_fixtures/channel-videos/no-card-author.html` mirroring live byline-less single-author channel lockups: `#page-header` with `h1.dynamicTextViewModelH1` and `@handle` text in live-like `.ytPageHeaderViewModelContentMetadata`, one lockup with `.ytLockupViewModelContentImage`, title `a.ytLockupMetadataViewModelTitle` with `/watch?v=`, views/age metadata, **no** card `a[href*="/@"]`; verify `loadFixture('channel-videos', 'no-card-author')` loads, the lockup has no card `/@` link, and the header exposes name + `@handle`
- [x] 1.2 Add `tests/content-scripts/_fixtures/channel-videos/card-author-differs-from-header.html`: single-author lockup with a card `a[href*="/@"]` alias/name that differ from the `#page-header` handle/name; keep the existing fixture header spine; verify the card byline and header identities are distinct
- [x] 1.3 Add `tests/content-scripts/_fixtures/channel-videos/no-card-author-missing-header.html`: same byline-less single-author lockup as 1.1, with no usable header display name + `@handle`; verify the lockup has no card `/@` link and the header cannot yield an alias
- [x] 1.4 Add scrape tests to `tests/content-scripts/channel-videos/channel-videos.scrape.test.ts`: no-card-author expects video id, non-empty title, and one author whose alias/name match the fixture header handle/name; card-vs-header mismatch expects the **card** alias/name, not the header; header-miss expects `authors: []`; leave existing collab tests untouched
- [x] 1.5 Add inject tests to `tests/content-scripts/channel-videos/channel-videos.inject.test.ts` for no-card-author and header-miss: `.rating-root` under the channel inject target and no inject-failure alert; leave existing inject tests untouched
- [x] 1.6 Run `npm test` and verify the new no-card-author **scrape** test fails because authors are still empty, the mismatch and header-miss scrape tests already match current card/DOM behavior, and all pre-existing channel-videos tests stay green (inject may already pass because channel mounts with empty authors)

## 2. Green — header fallback on single-author card miss

- [x] 2.1 Add a channel header author reader used by `scrape.channelVideos.ts` that returns `{ alias, name }` from `#page-header`: display name from `h1.dynamicTextViewModelH1`, alias from `@handle` text in `.ytPageHeaderViewModelContentMetadata` via `aliasFromText` (never `UC…`, never display-name inventing); verify it is only consulted from the channel card scrape path
- [x] 2.2 Update `scrapeChannelCard` so collab cards still use lockup `ytInitialData` only; single-author cards use card DOM `/@…` first, then the header reader on miss; if header also misses, keep `authors: []`; verify the no-card-author scrape test passes, mismatch still returns the card author, happy-path still returns the card `/@` alias, collab still returns JSON co-authors, collab-missing-JSON still returns `authors: []`, and header-miss still returns `authors: []`
- [x] 2.3 Update the `tests/content-scripts/_fixtures/loadFixture.ts` author-source comment so channel single-author fixtures may use header name + `@handle` text after a card `/@…` miss, while happy-path still documents card DOM `/@…`
- [x] 2.4 Run full `npm test` and verify the suite is green, including the new channel scrape/inject tests and all pre-existing surfaces

## 3. Red — live header counts and views/age cards

- [x] 3.1 Update `tests/content-scripts/_fixtures/channel-videos/no-card-author.html` from the live compact channel snapshots: keep truncated neutral Animal Planet content; keep `#page-header` display name and live `.ytPageHeaderViewModelContentMetadata`; put `@animalplanet`, an empty delimiter span, and subscriber/video counts in that ContentMetadata block with no whitespace between the handle text and the first count digit; keep that header block compact (`prettier-ignore` if Prettier would insert whitespace); keep one lockup with views/age metadata and **no** card `a[href*="/@"]`; verify `loadFixture('channel-videos', 'no-card-author')` loads, header ContentMetadata `textContent` matches `/@animalplanet\d/`, current `aliasFromText` on that text does not return `animalplanet`, and the lockup has no card `/@` link
- [x] 3.2 Keep `no-card-author-missing-header.html` author-less with no usable header name + `@handle`; keep `card-author-differs-from-header.html` on a real card `/@…` byline that differs from the header; verify those two fixtures still expose those identities
- [x] 3.3 Tighten the no-card-author scrape test in `tests/content-scripts/channel-videos/channel-videos.scrape.test.ts` so it expects alias `animalplanet` and the header display name even though header metadata also contains counts; stop asserting that header ContentMetadata text equals `@animalplanet`; assert that header `textContent` matches `/@animalplanet\d/`; verify the test file encodes that exact-handle expectation
- [x] 3.4 Tighten the no-card-author inject path so `getAuthor` returns a stored average only for alias `animalplanet`; verify the inject test still looks for `.author-rating` after a successful header scrape, and that a concatenated alias cannot satisfy that stub
- [x] 3.5 Run `npm test` and verify the live-header no-card-author scrape test fails on current code because the concatenated header alias is not `animalplanet`, mismatch and header-miss scrape tests stay green, and pre-existing collab tests stay green

## 4. Green — header handle only

- [ ] 4.1 Update the channel header reader in `scrape.channelVideos.ts` to take the alias from the live `@handle` text under `#page-header`, not from concatenated `.ytPageHeaderViewModelContentMetadata` `textContent`; verify the reader still requires display name plus handle and still rejects `UC…`
- [ ] 4.2 Run `npm test` and verify the live-header no-card-author scrape test returns alias `animalplanet`, mismatch still returns the card author, collab still returns JSON co-authors, and header-miss still returns `authors: []`

## 5. Green — card byline, else header

- [ ] 5.1 Update single-author card scrape in `scrape.channelVideos.ts` so a byline exists only when the card has a `/@…` author link; a views/age first metadata row is a miss, then header fallback; this is the card `/@` invariant lock even if header fallback already returns the handle after 4.1; verify mismatch still returns the card `/@` author and collab still skips this card/header path
- [ ] 5.2 Add or keep a scrape test that a views/age first row with no card `/@` link is not used as the author, and that the no-card-author fixture still returns the header handle; keep the existing no-card-author scrape test if it already covers that miss; verify that coverage is present in `channel-videos.scrape.test.ts`
- [ ] 5.3 Run full `npm test` and verify the suite is green, including channel-videos scrape/inject tests for header fallback, card-first, and views/age miss, and all pre-existing surfaces

## Workflow follow-up

- Archive the change after the remaining tasks are complete and review is satisfied.
- Spec sync for `multi-author-ratings` and `surface-injection` happens at archive as usual.
