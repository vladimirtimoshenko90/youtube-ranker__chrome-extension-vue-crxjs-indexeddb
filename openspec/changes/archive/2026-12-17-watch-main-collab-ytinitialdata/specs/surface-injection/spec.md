# Spec Delta

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
For every injection surface, scrape MUST read only explicit page sources: rendered DOM (text, hrefs, attributes), and on watch-main only the classify-then-route author sources below. Author identity on home, search, and channel MUST come from DOM `/@…` links only. Watch-main MUST classify owner chrome as single-author (classic `ytd-channel-name` present and not hidden) or multi-author (classic `ytd-channel-name` missing or hidden), then take authors from owner DOM `/@…` only when single-author, or from watch-shaped script `ytInitialData` owner collab dialog list items only when multi-author (handle aliases, not `UC…` ids). Search, watch-sidebar, and channel MUST NOT use script `ytInitialData` to supply author identity. Scrape MUST NOT use Polymer element `.data` / `__data` or equivalent hidden element payload walks.

#### Scenario: Watch-main does not fill authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped but only exposes channel ids without handle aliases
- **THEN** the scrape result MUST NOT invent author aliases from those channel ids (authors remain empty for that miss)

#### Scenario: Watch-main fills authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped for that video and lists co-author handle aliases in the owner collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Watch-main leaves authors empty when DOM and ytInitialData both miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is absent, not watch-shaped for that video, or has no collab dialog aliases
- **THEN** the scrape result has an empty authors list (no inventing aliases)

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
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel), given that surface’s shortcut happy-path fixture, scrape MUST return a video id and a non-empty title. Home, search, watch-main, and channel MUST also return at least one author alias. Home, search, and channel aliases MUST come from an explicit DOM `/@…` link. Watch-main happy-path (single-author chrome) MUST use DOM `/@…`; the separate multi-author collab fixture MUST supply aliases via watch-shaped `ytInitialData` after collab classification. Watch-sidebar author rules are in the watch-sidebar happy-path author-less requirement.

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

## ADDED Requirements

### Requirement: Watch-main multi-author fixture mirrors live collab chrome
The watch-main multi-author fixture MUST mirror live collab owner chrome: classic `ytd-channel-name` hidden or absent, attributed owner label without per-author `/@…` `<a href>` links under the owner renderer, player inject target present, and watch-shaped script `ytInitialData` providing the co-author handle aliases used by scrape. The fixture MUST NOT invent owner DOM `/@…` co-author anchors that live YouTube does not render.

#### Scenario: Multi-author fixture has no owner /@ author links
- **WHEN** the watch-main multi-author fixture is loaded
- **THEN** `ytd-video-owner-renderer` / `#owner` has no `a[href*="/@"]` author link

#### Scenario: Multi-author fixture scrapes co-authors via ytInitialData
- **WHEN** watch-main scrape runs against the multi-author fixture with a matching watch `v=`
- **THEN** the result includes a video id, a non-empty title, and at least two distinct co-author aliases from the fixture’s watch-shaped `ytInitialData`

#### Scenario: Multi-author fixture inject mounts editable widget
- **WHEN** the watch-main handler runs on the multi-author fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
