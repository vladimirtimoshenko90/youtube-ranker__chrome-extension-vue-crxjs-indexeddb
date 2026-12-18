# Spec Delta

## ADDED Requirements

### Requirement: Channel multi-author fixture mirrors live collab chrome
The channel multi-author fixture MUST mirror live collab lockups: title `/watch?v=` link, `.ytLockupViewModelContentImage` inject target, collab chrome with no per-author DOM `/@…` author anchors, and script `ytInitialData` co-author handle aliases for that video id. It MUST NOT invent card DOM `/@…` co-author anchors live YouTube does not render.

#### Scenario: Multi-author channel fixture has no card /@ author links
- **WHEN** the channel multi-author fixture is loaded
- **THEN** the channel lockup has no `a[href*="/@"]` author link under its metadata

#### Scenario: Multi-author channel fixture scrapes co-authors via ytInitialData
- **WHEN** channel scrape runs against the multi-author fixture on a channel or `@` path
- **THEN** the result includes a video id, a non-empty title, and at least two distinct co-author aliases from the fixture’s script `ytInitialData`

#### Scenario: Multi-author channel fixture inject mounts readonly widget
- **WHEN** the channel handler runs on the multi-author fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no inject-failure alert is present under that inject target

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main and channel as below. Home and search authors MUST come from DOM `/@…` only. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel: single → card DOM `/@…`; multi → lockup collab dialog aliases for that video id. Search and watch-sidebar MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

#### Scenario: Watch-main does not fill authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped but only exposes channel ids without handle aliases
- **THEN** the scrape result MUST NOT invent author aliases from those channel ids (authors remain empty for that miss)

#### Scenario: Watch-main fills authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped for that video and lists co-author handle aliases in the owner collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Watch-main leaves authors empty when DOM and ytInitialData both miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is absent, not watch-shaped for that video, or has no collab dialog aliases
- **THEN** the scrape result has an empty authors list (no inventing aliases)

#### Scenario: Channel fills authors from ytInitialData on collab cards
- **WHEN** channel scrape classifies a card as multi-author and script `ytInitialData` lists co-author handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Channel leaves authors empty when collab JSON misses
- **WHEN** channel scrape classifies a card as multi-author and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result has an empty authors list (no inventing aliases)

#### Scenario: Home does not fill authors from ytInitialData after DOM miss
- **WHEN** home scrape runs for a card with no `/@…` author link in the card DOM, but script `ytInitialData` contains a lockup for that video’s `contentId` with a `browseId`
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData`

#### Scenario: Search, sidebar, and channel do not parse ytInitialData
- **WHEN** search or watch-sidebar scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

### Requirement: Inject-failure alert shows typed reason
The inject-failure alert MUST show a compact high-contrast mark (warning triangle) with a short on-screen reason label from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar and channel MUST NOT use `missing-author` because those surfaces’ successful scrapes may be author-less when id/title are present.

#### Scenario: Label shows missing-author on an author-required surface
- **WHEN** home, search, or watch-main scrape fails because authors are required and none were scraped, and the inject-failure alert is mounted
- **THEN** the alert shows on-screen text whose meaning is missing author

#### Scenario: Label shows missing-video-id when id is absent
- **WHEN** scrape fails because a usable video id is absent and the inject-failure alert is mounted
- **THEN** the alert shows on-screen text whose meaning is missing video id

#### Scenario: Watch-sidebar incomplete scrape does not report missing-author
- **WHEN** watch-sidebar scrape fails for a related lockup with inject-into present
- **THEN** the failure reason is not `missing-author`

#### Scenario: Channel author-less mount does not report missing-author
- **WHEN** channel scrape has a video id and title but no authors and the channel handler runs with inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`
