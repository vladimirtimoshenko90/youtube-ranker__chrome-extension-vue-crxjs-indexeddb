# surface-injection Specification

## Purpose

Covers scraping video metadata from page surfaces and injecting rating UI, with one lightweight happy-path fixture check per existing injection surface.

## Requirements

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
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel), given that surface’s shortcut happy-path fixture, scrape MUST return a video id and a non-empty title. Home, search, watch-main, and channel MUST also return at least one author alias from an explicit DOM `/@…` link (no UC… / ytInitialData / Polymer `.data` for identity). Watch-sidebar author rules are in the watch-sidebar happy-path author-less requirement.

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
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Channel happy-path fixture scrapes successfully
- **WHEN** channel scrape runs against the channel happy-path fixture on a channel or `@` path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose alias matches a `/@…` handle from explicit DOM

### Requirement: Watch-sidebar happy-path is author-less
The watch-sidebar happy-path fixture MUST mirror live related lockups: video title `/watch?v=` link and thumbnail inject target present, channel name as plain text, and no author `/@` `<a>`. Watch-sidebar scrape against that fixture MUST return an empty authors list.

#### Scenario: Sidebar fixture has no author alias link
- **WHEN** the watch-sidebar happy-path fixture is loaded
- **THEN** the related lockup has no `a[href*="/@"]` author link

#### Scenario: Sidebar happy-path scrape returns empty authors
- **WHEN** watch-sidebar scrape runs against that fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

### Requirement: Happy-path inject per injection surface
For each existing scrape/inject surface, when scrape succeeds on that surface’s happy-path fixture, the surface handler MUST mount rating UI so a `.rating-root` is present under that surface’s inject target. On watch-sidebar, that mount MUST show video-rating UI and MUST NOT show author-average rating rows.

#### Scenario: Inject on home happy-path fixture
- **WHEN** the home handler runs on the home happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the home inject target

#### Scenario: Inject on search happy-path fixture
- **WHEN** the search handler runs on the search happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the search inject target

#### Scenario: Inject on watch-main happy-path fixture
- **WHEN** the watch-main handler runs on the watch-main happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target

#### Scenario: Inject on watch-sidebar happy-path fixture
- **WHEN** the watch-sidebar handler runs on the watch-sidebar happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-sidebar inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Inject on channel happy-path fixture
- **WHEN** the channel handler runs on the channel happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target

### Requirement: Surface handlers work without the polling loop
Each surface handler MUST be invocable without the content-script interval so fixture tests can call it directly.

#### Scenario: Handlers invoked without interval
- **WHEN** any surface handler is called once on its loaded happy-path fixture
- **THEN** scrape and inject for that call do not require the content-script interval to be running

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from home (watch-shaped script `ytInitialData` absent or unusable), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author alias whenever the watch primary column owner chrome exposes an explicit `/@…` author link.

#### Scenario: Handle-only owner succeeds without channel id
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is `/@…` handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference may or may not appear under the watch primary column
- **THEN** the result includes that video id, a non-empty title, and at least one author whose alias matches the owner handle (channel id links MUST NOT be required or used as author identity)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
