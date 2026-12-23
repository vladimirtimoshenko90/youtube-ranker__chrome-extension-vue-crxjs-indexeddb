# Spec Delta

## ADDED Requirements

### Requirement: Home multi-author fixture mirrors live collab chrome
The home multi-author fixture MUST mirror live collab home lockups: title `/watch?v=` link, inject target, collab chrome with no per-author DOM `/@…` author anchors, and script `ytInitialData` co-author handle aliases for that video id. It MUST NOT invent card DOM `/@…` co-author anchors live YouTube does not render.

#### Scenario: Multi-author home fixture has no card /@ author links
- **WHEN** the home multi-author fixture is loaded
- **THEN** the home lockup has no `a[href*="/@"]` author link

#### Scenario: Multi-author home fixture scrapes co-authors via ytInitialData
- **WHEN** home scrape runs against the multi-author fixture on the home path
- **THEN** the result includes a video id, a non-empty title, and at least two distinct co-author aliases from the fixture’s script `ytInitialData`

#### Scenario: Multi-author home fixture inject mounts readonly widget
- **WHEN** the home handler runs on the multi-author fixture after a successful scrape
- **THEN** a `.rating-root` is present under the home inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Home multi-author missing-JSON fixture stays author-less
The home multi-author missing-`ytInitialData` fixture MUST mirror a live collab home lockup whose script JSON has no usable collab dialog aliases for that video id. Home scrape against that fixture MUST return an empty authors list, and inject MUST still mount the readonly video widget.

#### Scenario: Missing-JSON home fixture scrapes empty authors
- **WHEN** home scrape runs against the home multi-author missing-`ytInitialData` fixture
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Missing-JSON home fixture inject mounts readonly widget
- **WHEN** the home handler runs on the missing-`ytInitialData` fixture after a successful scrape
- **THEN** a `.rating-root` is present under the home inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Home collab fixture with a card /@ prefers the DOM alias
The home collab-with-DOM-author fixture MUST expose collab chrome (`yt-avatar-stack-view-model`) plus a card DOM `/@…` author link, and script `ytInitialData` MUST list different co-author aliases for that video id. Home scrape against that fixture MUST return the DOM alias and MUST NOT take author identity from `ytInitialData`.

#### Scenario: Collab home fixture with /@ scrapes the DOM alias
- **WHEN** home scrape runs against the home collab-with-DOM-author fixture
- **THEN** the result includes a video id, a non-empty title, and one author whose alias matches the card `/@…` handle
- **AND** those aliases do not come from the fixture’s `ytInitialData` co-author list

### Requirement: Home single-author missing-author fixture still fails scrape
The home single-author missing-author fixture MUST expose a single-author shaped lockup (no avatar stack) with video id/title and no card DOM `/@…` author link. Home scrape against that fixture MUST fail with `missing-author`. The home handler MUST mount an inject-failure alert and MUST NOT mount `.rating-root`.

#### Scenario: Single-author missing-author fixture fails scrape
- **WHEN** home scrape runs against the home single-author missing-author fixture
- **THEN** scrape fails with `missing-author`

#### Scenario: Single-author missing-author fixture inject shows the failure alert
- **WHEN** the home handler runs on the single-author missing-author fixture
- **THEN** an inject-failure alert with reason `missing-author` is present under the home inject target
- **AND** no `.rating-root` is present under that inject target

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main, channel, and collab home cards as below. Search authors MUST come from DOM `/@…` only. Single-author home cards MUST take authors from DOM `/@…` only. Home collab cards: card DOM `/@…` when present, otherwise lockup collab dialog aliases for that video id. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…` link, then channel page header display name + live `.ytPageHeaderViewModelContentMetadata` `@handle` text when the card byline is absent; multi → lockup collab dialog aliases for that video id. Search and watch-sidebar MUST NOT use `ytInitialData` for author identity. Single-author home cards MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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
- **WHEN** home scrape classifies a card as multi-author, the card DOM has no `/@…` author link, and script `ytInitialData` lists co-author handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Home leaves authors empty when collab JSON misses
- **WHEN** home scrape classifies a card as multi-author and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result has an empty authors list (no inventing aliases)

#### Scenario: Search and sidebar do not parse ytInitialData
- **WHEN** search or watch-sidebar scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

### Requirement: Inject-failure alert shows typed reason
The inject-failure alert MUST show a compact high-contrast mark (warning triangle) with a short on-screen reason label from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar and channel MUST NOT use `missing-author` because those surfaces’ successful scrapes may be author-less when id/title are present. Collab home cards MUST NOT use `missing-author` when id/title scrape succeeds and authors cannot be resolved. Single-author home cards MAY still use `missing-author`.

#### Scenario: Label shows missing-author on an author-required surface
- **WHEN** a single-author home card, search, or watch-main scrape fails because authors are required and none were scraped, and the inject-failure alert is mounted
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
