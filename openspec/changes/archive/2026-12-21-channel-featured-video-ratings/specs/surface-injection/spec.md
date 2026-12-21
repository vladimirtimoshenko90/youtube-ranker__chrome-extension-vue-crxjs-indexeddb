# Spec Delta

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main and channel as below. Home and search authors MUST come from DOM `/@…` only. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…`; multi → lockup collab dialog aliases for that video id. Search and watch-sidebar MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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

#### Scenario: Search and sidebar do not parse ytInitialData
- **WHEN** search or watch-sidebar scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

## ADDED Requirements

### Requirement: Channel featured video is a supported injection location
On a channel page (an `/@…` or `/channel/UC…` path), the featured video player at the top of the channel Home tab MUST be a supported injection location in addition to the channel lockup cards. The featured-video handler MUST reuse the channel surface's read-only widget and MUST NOT make the widget editable (non-watch contexts stay read-only).

#### Scenario: Featured video present on channel Home
- **WHEN** the channel handler runs on a channel Home fixture that contains the featured-video player renderer
- **THEN** a `.rating-root` is present at the featured-video injection location

#### Scenario: Featured video widget is read-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** no editable rating controls are present in that widget, matching the channel-card widget behavior

### Requirement: Channel featured video scrape
Featured-video scrape MUST read the video id and non-empty title from the featured player's title `/watch?v=` link (DOM only; no `ytInitialData`, no Polymer `.data`). Author scenarios are out of scope for this change: the scrape MUST NOT take author identity from the byline, lockups, page chrome, or `ytInitialData`, and its authors list stays empty.

#### Scenario: Featured video scrapes id and title
- **WHEN** featured-video scrape runs on the channel featured-video fixture on a channel path
- **THEN** the result includes the fixture's video id and a non-empty title
- **AND** the authors list is empty (no invented authors)

### Requirement: Channel featured video fixture mirrors live chrome
The channel featured-video fixture MUST mirror the live featured player chrome from the provided snapshot: a `ytd-channel-video-player-renderer` with a title containing a `/watch?v=` link and an injection location near the player's metadata area, alongside at least one channel lockup card. It MUST NOT invent author `/@…` anchors that live YouTube does not render in the featured-video chrome. The fixture must remain neutral content.

#### Scenario: Fixture exposes featured player and card markers
- **WHEN** the channel featured-video fixture is loaded on a channel path
- **THEN** the featured player renderer with its title watch link and at least one channel lockup card are both present in the DOM
