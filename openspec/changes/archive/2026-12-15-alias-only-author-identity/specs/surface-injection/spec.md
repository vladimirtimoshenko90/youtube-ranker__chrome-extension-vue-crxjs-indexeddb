# Spec Delta

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
For every injection surface, scrape MUST read only explicit page sources: rendered DOM (text, hrefs, attributes). Author identity MUST come from DOM `/@…` links. Scrape MUST NOT use script `ytInitialData` to supply author identity, and MUST NOT use Polymer element `.data` / `__data` or equivalent hidden element payload walks.

#### Scenario: Watch-main does not fill authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape runs for the current `v=` and the owner chrome has no `/@…` author href, but script `ytInitialData` is watch-shaped for that video and lists author channel ids
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData` (authors remain empty for that miss)

#### Scenario: Home does not fill authors from ytInitialData after DOM miss
- **WHEN** home scrape runs for a card with no `/@…` author link in the card DOM, but script `ytInitialData` contains a lockup for that video’s `contentId` with a `browseId`
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData`

#### Scenario: Search, sidebar, and channel do not parse ytInitialData
- **WHEN** search, watch-sidebar, or channel scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

### Requirement: Happy-path scrape per injection surface
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel), given that surface’s shortcut happy-path fixture, scrape MUST return a video id, a non-empty title, and at least one author with a non-empty alias from an explicit DOM `/@…` link. Happy-path fixtures MUST expose that alias through explicit DOM and MUST NOT require channel ids (`UC…`) or script `ytInitialData` for author identity. Fixtures MUST NOT rely on Polymer `.data`.

#### Scenario: Home happy-path fixture scrapes successfully
- **WHEN** home scrape runs against the home happy-path fixture on the home path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose alias matches the fixture’s `/@…` handle (without requiring a channel id)

#### Scenario: Search happy-path fixture scrapes successfully
- **WHEN** search scrape runs against the search happy-path fixture on a results path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose alias matches the fixture’s `/@…` handle

#### Scenario: Watch-main happy-path fixture scrapes successfully
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture with a watch URL containing `v=`
- **THEN** the result includes that video id, a non-empty title, and at least one author whose alias matches the fixture’s `/@…` handle

#### Scenario: Watch-sidebar happy-path fixture scrapes successfully
- **WHEN** watch-sidebar scrape runs against the watch-sidebar happy-path fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose alias matches the fixture’s `/@…` handle

#### Scenario: Channel happy-path fixture scrapes successfully
- **WHEN** channel scrape runs against the channel happy-path fixture on a channel or `@` path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose alias matches a `/@…` handle from explicit DOM

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from home (watch-shaped script `ytInitialData` absent or unusable), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author alias whenever the watch primary column owner chrome exposes an explicit `/@…` author link.

#### Scenario: Handle-only owner succeeds without channel id
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is `/@…` handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference may or may not appear under the watch primary column
- **THEN** the result includes that video id, a non-empty title, and at least one author whose alias matches the owner handle (channel id links MUST NOT be required or used as author identity)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
