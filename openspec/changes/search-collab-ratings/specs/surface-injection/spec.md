# Spec Delta

## ADDED Requirements

### Requirement: Search multi-author fixture mirrors live collab chrome
The search multi-author fixture MUST mirror live collab search rows: `ytd-video-renderer`, title `a#video-title` with `/watch?v=`, `ytd-thumbnail` alert target, collab chrome with `yt-avatar-stack-view-model`, plain-text co-author label, no per-author DOM `/@…` author anchors, and script `ytInitialData` `videoRenderer` collab dialog handle aliases for that video id. It MUST NOT invent row DOM `/@…` co-author anchors live YouTube does not render.

#### Scenario: Multi-author search fixture has no row /@ author links
- **WHEN** the search multi-author fixture is loaded
- **THEN** the search video row has no `a[href*="/@"]` author link

#### Scenario: Multi-author search fixture scrapes co-authors via ytInitialData
- **WHEN** search scrape runs against the multi-author fixture on a results path
- **THEN** the result includes a video id, a non-empty title, and at least two distinct co-author aliases from the fixture’s script `ytInitialData`

#### Scenario: Multi-author search fixture inject mounts readonly widget
- **WHEN** the search handler runs on the multi-author fixture after a successful scrape
- **THEN** a `.rating-root` is present under the search inject target
- **AND** no inject-failure alert is present under that row’s thumbnail

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main, channel, collab home cards, and collab search rows as below. Single-author search rows MUST take authors from DOM `/@…` only. Search collab rows MUST take `videoRenderer` collab dialog aliases for that video id and MUST NOT take author identity from row DOM `/@…`. Single-author home cards MUST take authors from DOM `/@…` only. Home collab cards MUST take lockup collab dialog aliases for that video id and MUST NOT take author identity from card DOM `/@…`. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…` link, then channel page header display name + live `.ytPageHeaderViewModelContentMetadata` `@handle` text when the card byline is absent; multi → lockup collab dialog aliases for that video id. Watch-sidebar MUST NOT use `ytInitialData` for author identity. Single-author search rows MUST NOT use `ytInitialData` for author identity. Single-author home cards MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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

#### Scenario: Channel fills single-author from header when card byline is absent
- **WHEN** channel scrape classifies a card as single-author, the card DOM has no `/@…` author link, and the channel page header exposes a display name and `@handle` text
- **THEN** the scrape result includes one author whose alias matches that header handle

#### Scenario: Channel header alias stays the handle when counts are present
- **WHEN** channel scrape classifies a card as single-author, the card DOM has no `/@…` author link, and the channel page header ContentMetadata `textContent` joins the `@handle` directly to a subscriber or video count digit
- **THEN** the scrape result includes one author whose alias matches that header handle only

#### Scenario: Channel views/age card row is a missing byline
- **WHEN** channel scrape classifies a card as single-author, the card’s first metadata row is views/age text, the card has no DOM `/@…` author link, and the channel page header exposes a display name and `@handle`
- **THEN** the scrape result includes one author whose alias matches that header handle

#### Scenario: Channel single-author card byline wins over a different header handle
- **WHEN** channel scrape classifies a card as single-author and the card DOM `/@…` alias differs from the channel page header `@handle`
- **THEN** the scrape result includes the card byline alias, not the header handle

#### Scenario: Home does not fill authors from ytInitialData after DOM miss
- **WHEN** home scrape runs for a single-author shaped card with no `/@…` author link in the card DOM, but script `ytInitialData` contains a lockup for that video’s `contentId` with a `browseId`
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData`

#### Scenario: Home fills authors from ytInitialData on collab cards
- **WHEN** home scrape classifies a card as multi-author and script `ytInitialData` lists co-author handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Home leaves authors empty when collab JSON misses
- **WHEN** home scrape classifies a card as multi-author and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result has an empty authors list (no inventing aliases)

#### Scenario: Search does not fill authors from ytInitialData after DOM miss
- **WHEN** search scrape runs for a single-author shaped row with no `/@…` author link in the row DOM, but script `ytInitialData` contains a `videoRenderer` for that video id with a channel handle
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData`

#### Scenario: Search fills authors from ytInitialData on collab rows
- **WHEN** search scrape classifies a row as multi-author and script `ytInitialData` lists co-author handle aliases in that video’s `videoRenderer` collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Search leaves authors empty when collab JSON misses
- **WHEN** search scrape classifies a row as multi-author and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result has an empty authors list (no inventing aliases)

#### Scenario: Search and sidebar do not parse ytInitialData
- **WHEN** single-author search scrape or watch-sidebar scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

### Requirement: Happy-path scrape per injection surface
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel), given that surface’s shortcut happy-path fixture, scrape MUST return a video id and a non-empty title. Home, search, watch-main, and channel MUST also return at least one author alias. Home, search, and channel happy-path aliases MUST come from an explicit DOM `/@…` link. Watch-main happy-path (single-author chrome) MUST use DOM `/@…`; the separate multi-author collab fixture MUST supply aliases via watch-shaped `ytInitialData` after collab classification. Search happy-path (single-author chrome) MUST use DOM `/@…`; the separate search multi-author collab fixture MUST supply aliases via search-shaped `ytInitialData` `videoRenderer` collab dialogs after collab classification. Watch-sidebar author rules are in the watch-sidebar happy-path author-less requirement.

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

### Requirement: Inject-failure alert shows typed reason
The inject-failure alert MUST show a compact high-contrast mark (warning triangle) with a short on-screen reason label from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar and channel MUST NOT use `missing-author` because those surfaces’ successful scrapes may be author-less when id/title are present. Collab home cards and collab search rows MUST NOT use `missing-author` when id/title scrape succeeds and authors cannot be resolved. Single-author home cards and single-author search rows MAY still use `missing-author`.

#### Scenario: Label shows missing-author on an author-required surface
- **WHEN** a single-author home card, single-author search row, or watch-main scrape fails because authors are required and none were scraped, and the inject-failure alert is mounted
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

#### Scenario: Home collab author-less mount does not report missing-author
- **WHEN** a collab-shaped home card scrape has a video id and title but no authors and the home handler runs with inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`

#### Scenario: Search collab author-less mount does not report missing-author
- **WHEN** a collab-shaped search row scrape has a video id and title but no authors and the search handler runs with thumbnail inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`
