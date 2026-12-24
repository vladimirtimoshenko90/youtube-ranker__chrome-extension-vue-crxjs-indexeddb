# Spec Delta

## ADDED Requirements

### Requirement: Watch-playlist is a supported injection location
On a `/watch` path, when the watch playlist panel is rendered, each panel video row MUST be a supported video-rating injection location. The widget MUST be read-only and overlay the row thumbnail. Query strings MUST be ignored. If the panel or its video rows are absent, the handler MUST mount nothing.

#### Scenario: Watch path with a rendered playlist panel mounts ratings
- **WHEN** the watch-playlist handler runs on a watch fixture whose playlist panel contains a video row
- **THEN** a `.rating-root` is present under that row’s thumbnail inject target

#### Scenario: Watch-playlist widget is read-only
- **WHEN** the watch-playlist `.rating-root` is mounted
- **THEN** no editable rating controls are present in that widget

#### Scenario: Missing playlist panel skips inject
- **WHEN** the watch-playlist handler runs on a watch page whose playlist panel is absent
- **THEN** no `.rating-root` is mounted for watch-playlist

### Requirement: Watch-playlist scrape
Watch-playlist scrape MUST read the video id from the row `/watch?v=` href and a non-empty title from the row title text. Scrape MUST NOT take author identity from the byline, playlist header, or `ytInitialData`. Authors MUST stay empty. A row href that also carries extra query params such as `list=`, `index=`, or `pp=` MUST still yield the `v=` id.

#### Scenario: Watch-playlist scrapes id and title without authors
- **WHEN** watch-playlist scrape runs on the watch-playlist happy-path fixture
- **THEN** the result includes the fixture’s video id and a non-empty title
- **AND** the authors list is empty

#### Scenario: Extra watch query params do not hide the video id
- **WHEN** watch-playlist scrape runs on a row whose href is `/watch?v=<id>&list=<list>&index=1&pp=iAQB`
- **THEN** the result includes that video id

### Requirement: Watch-playlist fixture mirrors live chrome
The watch-playlist happy-path fixture MUST mirror live watch playlist panel rows: a `ytd-playlist-panel-video-renderer` with a `/watch?v=` row href, a `ytd-thumbnail` inject target, a title text node, and a plain-text byline. The fixture MUST NOT invent `/@…` author anchors that live panel rows do not render. The fixture must remain truncated and neutral content.

#### Scenario: Fixture exposes a playlist panel video row
- **WHEN** the watch-playlist happy-path fixture is loaded
- **THEN** a `ytd-playlist-panel-video-renderer` with its watch href, title text, and `ytd-thumbnail` is present in the DOM

#### Scenario: Fixture has no row author alias link
- **WHEN** the watch-playlist happy-path fixture is loaded
- **THEN** that panel row has no `a[href*="/@"]` author link

### Requirement: Watch-playlist incomplete scrape mounts a failure alert
When a watch-playlist row has a thumbnail inject target and scrape cannot produce a video id or title, the handler MUST mount an inject-failure alert on that thumbnail. The alert MUST NOT use `missing-author`. If the thumbnail is absent, the handler MUST NOT mount an alert for that row.

#### Scenario: Missing id or title shows an alert on the thumbnail
- **WHEN** the watch-playlist handler runs on a row with `ytd-thumbnail` present and scrape fails for missing video id or title
- **THEN** an inject-failure alert is present under that thumbnail
- **AND** no ratings `.rating-root` is mounted for that row

#### Scenario: Missing thumbnail skips the alert
- **WHEN** the watch-playlist handler runs on a row whose `ytd-thumbnail` is absent
- **THEN** no inject-failure alert is mounted for that row

### Requirement: Playlist page is a supported injection location
On pathname `/playlist`, each main playlist video lockup MUST be a supported video-rating injection location. The widget MUST be read-only and overlay the lockup thumbnail. Query strings MUST be ignored.

#### Scenario: Playlist path mounts ratings on a main video lockup
- **WHEN** the playlist handler runs on a playlist fixture whose path is `/playlist`
- **THEN** a `.rating-root` is present under that lockup’s thumbnail inject target

#### Scenario: Playlist widget is read-only
- **WHEN** the playlist `.rating-root` is mounted
- **THEN** no editable rating controls are present in that widget

### Requirement: Playlist scrape
Playlist scrape MUST read video id and non-empty title from the lockup title `/watch?v=` link. Scrape MUST NOT take author identity from the byline, page chrome, or `ytInitialData`. Authors MUST stay empty. A title href that also carries extra query params such as `list=`, `index=`, `t=`, or `pp=` MUST still yield the `v=` id.

#### Scenario: Playlist scrapes id and title without authors
- **WHEN** playlist scrape runs on the playlist happy-path fixture
- **THEN** the result includes the fixture’s video id and a non-empty title
- **AND** the authors list is empty

#### Scenario: Extra watch query params do not hide the video id
- **WHEN** playlist scrape runs on a lockup whose title href is `/watch?v=<id>&list=<list>&index=1&t=3s`
- **THEN** the result includes that video id

### Requirement: Playlist fixture mirrors live chrome
The playlist happy-path fixture MUST mirror live playlist-page video lockups: a horizontal `yt-lockup-view-model` with a title `/watch?v=` link, a `yt-thumbnail-view-model` inject target, and views/age metadata. The fixture MUST NOT invent `/@…` author anchors that live playlist video lockups do not render. The fixture must remain truncated and neutral content.

#### Scenario: Fixture exposes a playlist video lockup
- **WHEN** the playlist happy-path fixture is loaded
- **THEN** a horizontal `yt-lockup-view-model` with its title watch link and `yt-thumbnail-view-model` is present in the DOM

#### Scenario: Fixture has no author alias link
- **WHEN** the playlist happy-path fixture is loaded
- **THEN** that lockup has no `a[href*="/@"]` author link

### Requirement: Playlist handler skips recommended collection cards
On a `/playlist` page, recommended playlist collection cards MUST NOT be injection locations. The playlist handler MUST inject only the main playlist video lockups.

#### Scenario: Collection card is not injected
- **WHEN** the playlist handler runs on a playlist page that also contains a recommended playlist collection lockup
- **THEN** no `.rating-root` is mounted for that collection card

### Requirement: Playlist incomplete scrape mounts a failure alert
When a main playlist video lockup has a thumbnail inject target and scrape cannot produce a video id or title, the handler MUST mount an inject-failure alert on that thumbnail. The alert MUST NOT use `missing-author`. If the thumbnail is absent, the handler MUST NOT mount an alert for that lockup.

#### Scenario: Missing id or title shows an alert on the thumbnail
- **WHEN** the playlist handler runs on a lockup with thumbnail inject-into present and scrape fails for missing video id or title
- **THEN** an inject-failure alert is present under that thumbnail
- **AND** no ratings `.rating-root` is mounted for that lockup

#### Scenario: Missing thumbnail skips the alert
- **WHEN** the playlist handler runs on a lockup whose thumbnail inject-into is absent
- **THEN** no inject-failure alert is mounted for that lockup

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main, channel, collab home cards, and collab search rows as below. Single-author search rows MUST take authors from DOM `/@…` only. Search collab rows MUST take `videoRenderer` collab dialog aliases for that video id and MUST NOT take author identity from row DOM `/@…`. Single-author home cards MUST take authors from DOM `/@…` only. Home collab cards MUST take lockup collab dialog aliases for that video id and MUST NOT take author identity from card DOM `/@…`. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…` link, then channel page header display name + live `.ytPageHeaderViewModelContentMetadata` `@handle` text when the card byline is absent; multi → lockup collab dialog aliases for that video id. Watch-sidebar and channel-search MUST NOT use `ytInitialData` for author identity. Channel-search MUST NOT scrape author identity at all. Watch-playlist and playlist MUST NOT use `ytInitialData` for author identity. Watch-playlist and playlist MUST NOT scrape author identity at all. Single-author search rows MUST NOT use `ytInitialData` for author identity. Single-author home cards MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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

#### Scenario: Channel search does not parse ytInitialData or author chrome
- **WHEN** channel-search scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields
- **AND** the authors list stays empty

#### Scenario: Watch-playlist and playlist do not parse ytInitialData or author chrome
- **WHEN** watch-playlist scrape or playlist scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields
- **AND** the authors list stays empty

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source

### Requirement: Happy-path scrape per injection surface
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel, channel-search, watch-playlist, playlist), given that surface’s shortcut happy-path fixture, scrape MUST return a video id and a non-empty title. Home, search, watch-main, and channel MUST also return at least one author alias. Home, search, and channel happy-path aliases MUST come from an explicit DOM `/@…` link. Watch-main happy-path (single-author chrome) MUST use DOM `/@…`; the separate multi-author collab fixture MUST supply aliases via watch-shaped `ytInitialData` after collab classification. Search happy-path (single-author chrome) MUST use DOM `/@…`; the separate search multi-author collab fixture MUST supply aliases via search-shaped `ytInitialData` `videoRenderer` collab dialogs after collab classification. Watch-sidebar, channel-search, watch-playlist, and playlist author rules are in their author-less requirements.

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

#### Scenario: Channel-search happy-path fixture scrapes successfully
- **WHEN** channel-search scrape runs against the channel-search happy-path fixture on a channel search path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Watch-playlist happy-path fixture scrapes successfully
- **WHEN** watch-playlist scrape runs against the watch-playlist happy-path fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Playlist happy-path fixture scrapes successfully
- **WHEN** playlist scrape runs against the playlist happy-path fixture on a `/playlist` path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

### Requirement: Happy-path inject per injection surface
For each existing scrape/inject surface, when scrape succeeds on that surface’s happy-path fixture, the surface handler MUST mount rating UI so a `.rating-root` is present under that surface’s inject target. On watch-sidebar, channel lockup cards, channel-search rows, watch-playlist rows, and playlist lockups, that mount MUST show video-rating UI and MUST NOT show author-average rating rows.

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
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Inject on channel-search happy-path fixture
- **WHEN** the channel-search handler runs on the channel-search happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel-search thumbnail inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Inject on watch-playlist happy-path fixture
- **WHEN** the watch-playlist handler runs on the watch-playlist happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-playlist thumbnail inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Inject on playlist happy-path fixture
- **WHEN** the playlist handler runs on the playlist happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the playlist thumbnail inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

### Requirement: Inject-failure alert shows typed reason
The inject-failure alert MUST show a compact high-contrast mark (warning triangle) with a short on-screen reason label from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar, channel, channel-search, watch-playlist, and playlist MUST NOT use `missing-author` because those surfaces’ successful scrapes may be author-less when id/title are present. Collab home cards and collab search rows MUST NOT use `missing-author` when id/title scrape succeeds and authors cannot be resolved. Single-author home cards and single-author search rows MAY still use `missing-author`.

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

#### Scenario: Channel-search author-less mount does not report missing-author
- **WHEN** channel-search scrape has a video id and title but no authors and the channel-search handler runs with thumbnail inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`

#### Scenario: Watch-playlist author-less mount does not report missing-author
- **WHEN** watch-playlist scrape has a video id and title but no authors and the watch-playlist handler runs with thumbnail inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`

#### Scenario: Playlist author-less mount does not report missing-author
- **WHEN** playlist scrape has a video id and title but no authors and the playlist handler runs with thumbnail inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`

#### Scenario: Home collab author-less mount does not report missing-author
- **WHEN** a collab-shaped home card scrape has a video id and title but no authors and the home handler runs with inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`

#### Scenario: Search collab author-less mount does not report missing-author
- **WHEN** a collab-shaped search row scrape has a video id and title but no authors and the search handler runs with thumbnail inject-into present
- **THEN** the handler mounts ratings rather than an inject-failure alert with reason `missing-author`
