# Tasks

Apply in order (**TDD**: red → green). Each `##` section is a commit boundary.

## 1. Red — fixture + failing tests first

- [x] 1.1 Add `tests/content-scripts/_fixtures/channel-videos/no-card-author.html` mirroring live byline-less single-author channel lockups: `#page-header` with `h1.dynamicTextViewModelH1` and `@handle` text in live-like `.ytPageHeaderViewModelContentMetadata`, one lockup with `.ytLockupViewModelContentImage`, title `a.ytLockupMetadataViewModelTitle` with `/watch?v=`, views/age metadata, **no** card `a[href*="/@"]`; verify `loadFixture('channel-videos', 'no-card-author')` loads, the lockup has no card `/@` link, and the header exposes name + `@handle`
- [x] 1.2 Add `tests/content-scripts/_fixtures/channel-videos/card-author-differs-from-header.html`: single-author lockup with a card `a[href*="/@"]` alias/name that differ from the `#page-header` handle/name; keep the existing fixture header spine so the header reader can see that header; verify the card byline and header identities are distinct
- [x] 1.3 Add `tests/content-scripts/_fixtures/channel-videos/no-card-author-missing-header.html`: same byline-less single-author lockup as 1.1, with no usable header display name + `@handle`; verify the lockup has no card `/@` link and the header cannot yield an alias
- [x] 1.4 Add scrape tests to `tests/content-scripts/channel-videos/channel-videos.scrape.test.ts`: no-card-author expects video id, non-empty title, and one author whose alias/name match the fixture header handle/name; card-vs-header mismatch expects the **card** alias/name, not the header; header-miss expects `authors: []`; leave existing collab tests untouched
- [x] 1.5 Add inject tests to `tests/content-scripts/channel-videos/channel-videos.inject.test.ts` for no-card-author and header-miss: `.rating-root` under the channel inject target and no inject-failure alert; leave existing inject tests untouched
- [x] 1.6 Run `npm test` and verify the new no-card-author **scrape** test fails because authors are still empty, the mismatch and header-miss scrape tests already match current card/DOM behavior, and all pre-existing channel-videos tests stay green (inject may already pass because channel mounts with empty authors)

## 2. Green — header fallback on single-author card miss

- [ ] 2.1 Add a channel header author reader used by `scrape.channelVideos.ts` that returns `{ alias, name }` from `#page-header`: display name from `h1.dynamicTextViewModelH1`, alias from `@handle` text via `aliasFromText`, accepting live `.ytPageHeaderViewModelContentMetadata` and existing fixture `.ytPageHeaderViewModelHeadlineMetadata` (never `UC…`, never display-name inventing); verify it is only consulted from the channel card scrape path
- [ ] 2.2 Update `scrapeChannelCard` so collab cards still use lockup `ytInitialData` only; single-author cards use card DOM `/@…` first, then the header reader on miss; if header also misses, keep `authors: []`; verify the no-card-author scrape test passes, mismatch still returns the card author, happy-path still returns the card `/@` alias, collab still returns JSON co-authors, collab-missing-JSON still returns `authors: []`, and header-miss still returns `authors: []`
- [ ] 2.3 Update the `tests/content-scripts/_fixtures/loadFixture.ts` author-source comment so channel single-author fixtures may use header name + `@handle` text after a card `/@…` miss, while happy-path still documents card DOM `/@…`
- [ ] 2.4 Run full `npm test` and verify the suite is green, including the new channel scrape/inject tests and all pre-existing surfaces

## Workflow follow-up

- Archive the change after apply is complete and review is satisfied.
- Spec sync for `multi-author-ratings` and `surface-injection` happens at archive as usual.
