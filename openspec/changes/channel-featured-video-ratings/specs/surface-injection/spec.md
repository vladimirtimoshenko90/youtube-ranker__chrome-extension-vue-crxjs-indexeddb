# Spec Delta

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main and channel as below. Home and search authors MUST come from DOM `/@…` only. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…`; multi → lockup collab dialog aliases for that video id. Channel featured video: authors MUST come from the featured video's own byline `/@…` link only, and MUST NOT be taken from lockups, page chrome, or `ytInitialData`; an empty authors list succeeds when id and title are present. Search and watch-sidebar MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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

#### Scenario: Featured video authors come only from its byline
- **WHEN** channel featured-video scrape runs on a channel page
- **THEN** author aliases come only from the featured video's own byline `/@…` link
- **AND** aliases from the page's other locations (lockup cards, page header or form chrome, script `ytInitialData`) are not used for the featured video

## ADDED Requirements

### Requirement: Channel featured video is a supported injection location
On a channel page (an `/@…` or `/channel/UC…` path), the featured video player at the top of the channel Home tab MUST be a supported injection location in addition to the channel lockup cards. The featured-video handler MUST reuse the channel surface's read-only widget and MUST NOT make the widget editable (non-watch contexts stay read-only).

#### Scenario: Featured video present alongside cards
- **WHEN** the channel handler runs on a channel Home fixture that contains both the featured-video player renderer and channel lockup cards
- **THEN** a `.rating-root` is present at the featured-video injection location and at the card inject targets

#### Scenario: Featured video widget is read-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** no editable rating controls are present in that widget, matching the channel-card widget behavior

### Requirement: Channel featured video scrape
Featured-video scrape MUST read the video id and non-empty title from the featured player's title `/watch?v=` link (DOM only; no `ytInitialData`, no Polymer `.data`). Author identity MUST come from the featured video's own byline only when that byline exposes an explicit `/@…` author link; otherwise the authors list MUST be empty and the scrape MUST still succeed (id + title are enough, same as author-less channel cards). Scrape MUST NOT invent aliases from the page's other locations.

#### Scenario: Featured video scrapes id and title
- **WHEN** featured-video scrape runs on the channel featured-video fixture on a channel path
- **THEN** the result includes the fixture's video id and a non-empty title

#### Scenario: Featured video byline alias is used when present
- **WHEN** the featured video's byline contains an explicit `/@…` author link
- **THEN** the result includes an author whose alias matches that handle

#### Scenario: Featured video without a byline alias succeeds author-less
- **WHEN** the featured video's byline is absent, hidden, or has no `/@…` link
- **THEN** the result still succeeds with an empty authors list
- **AND** no failure reason of `missing-author` is produced

### Requirement: Channel featured video fixture mirrors live chrome
The channel featured-video fixture MUST mirror the live featured player chrome from the provided snapshot: a `ytd-channel-video-player-renderer` with a title containing a `/watch?v=` link and an injection location near the player's metadata area, alongside at least one channel lockup card. It MUST NOT invent author `/@…` anchors that live YouTube does not render in the featured-video chrome. The fixture must remain neutral content.

#### Scenario: Fixture exposes featured player and card markers
- **WHEN** the channel featured-video fixture is loaded on a channel path
- **THEN** the featured player renderer with its title watch link and at least one channel lockup card are both present in the DOM

### Requirement: Featured video incomplete scrape mounts inject-failure alert
The featured-video injection location follows the existing inject-failure alert behavior: when the featured player exists but scrape cannot produce mountable video data for it, an inject-failure alert MUST mount at the featured-video injection location with a typed reason other than `missing-author`; when the featured player is not yet present, no alert mounts; when a later invocation scrapes successfully, the alert is replaced by the ratings root.

#### Scenario: Alert mounts for featured video when scrape fails
- **WHEN** the featured player is present and featured-video scrape cannot produce a video id or title
- **THEN** an inject-failure alert is present at the featured-video injection location
- **AND** its reason is not `missing-author`

#### Scenario: Later successful scrape upgrades the featured-video alert
- **WHEN** the featured-video injection location currently shows an inject-failure alert and a later handler invocation scrapes the featured video successfully
- **THEN** the alert is gone and a `.rating-root` is present at the featured-video injection location
