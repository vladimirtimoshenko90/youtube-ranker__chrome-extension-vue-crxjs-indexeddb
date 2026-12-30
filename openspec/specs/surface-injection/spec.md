# surface-injection Specification

## Purpose

Covers scraping video metadata from page surfaces and injecting rating UI, with one lightweight happy-path fixture check per existing injection surface.

## Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main, channel, collab home cards, and collab search rows as below. Single-author search rows MUST take authors from DOM `/@…` only. Search collab rows MUST take `videoRenderer` collab dialog aliases for that video id and MUST NOT take author identity from row DOM `/@…`. Single-author home cards MUST take authors from DOM `/@…` only. Home collab cards MUST take lockup collab dialog aliases for that video id and MUST NOT take author identity from card DOM `/@…`. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases, then collab dialog aliases for that video id from the same script's `videoRenderer` or lockup entries when the watch-shaped owner dialog yields none. Channel cards: single → card DOM `/@…` link, then channel page header display name + live `.ytPageHeaderViewModelContentMetadata` `@handle` text when the card byline is absent; multi → lockup collab dialog aliases for that video id. Watch-sidebar and channel-search MUST NOT use `ytInitialData` for author identity. History MUST NOT use `ytInitialData` for author identity. Channel-search MUST NOT scrape author identity at all. History MUST NOT scrape author identity at all. Watch-playlist and playlist MUST NOT use `ytInitialData` for author identity. Watch-playlist and playlist MUST NOT scrape author identity at all. Single-author search rows MUST NOT use `ytInitialData` for author identity. Single-author home cards MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

#### Scenario: Watch-main does not fill authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped but only exposes channel ids without handle aliases
- **THEN** the scrape result MUST NOT invent author aliases from those channel ids (authors remain empty for that miss)

#### Scenario: Watch-main fills authors from ytInitialData after DOM miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is watch-shaped for that video and lists co-author handle aliases in the owner collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Watch-main fills authors from non-watch-shaped ytInitialData after SPA navigation
- **WHEN** watch-main scrape classifies the page as multi-author, script `ytInitialData` is not watch-shaped for that video, and that script's `videoRenderer` or lockup entry for the current video id lists co-author handle aliases in its collab dialog
- **THEN** the scrape result includes those co-author aliases from `ytInitialData`

#### Scenario: Watch-main leaves authors empty when DOM and ytInitialData both miss
- **WHEN** watch-main scrape classifies the page as multi-author and script `ytInitialData` is absent or yields no collab dialog aliases for that video id in any shape (watch-shaped owner dialog, `videoRenderer`, or lockup)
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

#### Scenario: History does not parse ytInitialData or author chrome
- **WHEN** history scrape runs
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
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel, channel-search, history, watch-playlist, playlist), given that surface’s shortcut happy-path fixture, scrape MUST return a video id and a non-empty title. Home, search, watch-main, and channel MUST also return at least one author alias. Home, search, and channel happy-path aliases MUST come from an explicit DOM `/@…` link. Watch-main happy-path (single-author chrome) MUST use DOM `/@…`; the separate multi-author collab fixture MUST supply aliases via watch-shaped `ytInitialData` after collab classification. Search happy-path (single-author chrome) MUST use DOM `/@…`; the separate search multi-author collab fixture MUST supply aliases via search-shaped `ytInitialData` `videoRenderer` collab dialogs after collab classification. Watch-sidebar, channel-search, history, watch-playlist, and playlist author rules are in their author-less requirements.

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

#### Scenario: History happy-path fixture scrapes successfully
- **WHEN** history scrape runs against the history happy-path fixture on the history path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Watch-playlist happy-path fixture scrapes successfully
- **WHEN** watch-playlist scrape runs against the watch-playlist happy-path fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Playlist happy-path fixture scrapes successfully
- **WHEN** playlist scrape runs against the playlist happy-path fixture on a `/playlist` path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

### Requirement: Watch-main scrape resolves author when channel-name link has no handle
When the watch owner chrome shows a visible channel name whose link carries no `/@…` handle (for example a `/channel/UC…` link), watch-main scrape MUST still resolve the author when the owner chrome exposes another explicit `/@…` link: alias from that link, display name from the channel-name text. Channel ids (`UC…`) MUST NOT be used as author alias. When the owner chrome exposes no such link, scrape MUST fail as today.

#### Scenario: Channel-name link is a channel id URL
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the visible channel-name link is `/channel/UC…`, the channel-name text is a display name, and the owner chrome exposes exactly one other `/@…` link
- **THEN** the result includes that video id, a non-empty title, and one author whose alias is the handle from that `/@…` link and whose name is the channel-name text
- **AND** the alias is not a channel id (`UC…`)

#### Scenario: Widget mounts on channel-id-linked owner
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
- **AND** no inject-failure alert is present under that target

### Requirement: Watch-sidebar happy-path is author-less
The watch-sidebar happy-path fixture MUST mirror live related lockups: video title `/watch?v=` link and thumbnail inject target present, channel name as plain text, and no author `/@` `<a>`. Watch-sidebar scrape against that fixture MUST return an empty authors list.

#### Scenario: Sidebar fixture has no author alias link
- **WHEN** the watch-sidebar happy-path fixture is loaded
- **THEN** the related lockup has no `a[href*="/@"]` author link

#### Scenario: Sidebar happy-path scrape returns empty authors
- **WHEN** watch-sidebar scrape runs against that fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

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

### Requirement: Channel no-card-author fixture mirrors live byline-less cards
The channel no-card-author fixture MUST mirror live byline-less single-author lockups: title `/watch?v=` link, inject target, views/age metadata, no card DOM `/@…` author anchors, and a `#page-header` display name plus compact live `.ytPageHeaderViewModelContentMetadata` with `@handle` text and subscriber/video counts. It MUST NOT invent card DOM `/@…` author anchors. The fixture must remain truncated and neutral content.

#### Scenario: No-card-author fixture has no card /@ author links
- **WHEN** the channel no-card-author fixture is loaded
- **THEN** the channel lockup has no `a[href*="/@"]` author link
- **AND** the channel page header exposes a display name, `@handle` text, and subscriber/video counts in the same ContentMetadata block
- **AND** that ContentMetadata `textContent` joins the handle directly to a count digit

#### Scenario: No-card-author fixture scrapes the header author
- **WHEN** channel scrape runs against the no-card-author fixture on a channel or `@` path
- **THEN** the result includes a video id, a non-empty title, and one author whose alias matches the fixture header `@handle` only

#### Scenario: No-card-author fixture inject mounts readonly widget
- **WHEN** the channel handler runs on the no-card-author fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Channel card byline wins when the header handle differs
The channel card-author-differs-from-header fixture MUST expose a single-author card DOM `/@…` alias and display name that differ from the channel page header handle and display name. Channel scrape against that fixture MUST use the card byline author.

#### Scenario: Mismatch fixture scrapes the card author
- **WHEN** channel scrape runs against the card-author-differs-from-header fixture
- **THEN** the result includes a video id, a non-empty title, and one author whose alias and name match the card `/@…` byline, not the header handle

### Requirement: Channel no-card-author header-miss fixture stays author-less
The channel no-card-author-missing-header fixture MUST mirror a byline-less single-author lockup whose channel page header cannot yield a display name plus `@handle`. Channel scrape against that fixture MUST return an empty authors list, and inject MUST still mount the readonly video widget.

#### Scenario: Header-miss fixture scrapes empty authors
- **WHEN** channel scrape runs against the no-card-author-missing-header fixture
- **THEN** the result includes a video id, a non-empty title, and an empty authors list

#### Scenario: Header-miss fixture inject mounts readonly widget
- **WHEN** the channel handler runs on the no-card-author-missing-header fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Happy-path inject per injection surface
For each existing scrape/inject surface, when scrape succeeds on that surface’s happy-path fixture, the surface handler MUST mount rating UI so a `.rating-root` is present under that surface’s inject target. On watch-sidebar, channel lockup cards, channel-search rows, history lockups, watch-playlist rows, and playlist lockups, that mount MUST show video-rating UI and MUST NOT show author-average rating rows.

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

#### Scenario: Inject on history happy-path fixture
- **WHEN** the history handler runs on the history happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the history thumbnail inject target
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

### Requirement: Surface handlers work without the polling loop
Each surface handler MUST be invocable without the content-script interval so fixture tests can call it directly.

#### Scenario: Handlers invoked without interval
- **WHEN** any surface handler is called once on its loaded happy-path fixture
- **THEN** scrape and inject for that call do not require the content-script interval to be running

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from a listing page (watch-shaped script `ytInitialData` absent or unusable), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author alias whenever the watch primary column owner chrome exposes an explicit `/@…` author link. When such a page is collab-shaped instead, watch-main scrape MUST still return at least one author alias whenever the page's script `ytInitialData` (from the page the user navigated from) carries collab dialog aliases for the current video id in a `videoRenderer` or lockup entry.

#### Scenario: Handle-only owner succeeds without channel id
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is `/@…` handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference may or may not appear under the watch primary column
- **THEN** the result includes that video id, a non-empty title, and at least one author whose alias matches the owner handle (channel id links MUST NOT be required or used as author identity)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target

#### Scenario: Collab watch after SPA navigation scrapes co-authors from the from-page script
- **WHEN** watch-main scrape runs on a collab-shaped watch page reached by client-side navigation where the owner chrome has no `/@…` author href, and script `ytInitialData` is not watch-shaped for that video but its `videoRenderer` or lockup entry for the current video id lists co-author handle aliases in the collab dialog
- **THEN** the result includes the current video id, a non-empty title, and at least two distinct co-author aliases
- **AND** no aliases are channel ids (`UC…`)

### Requirement: Watch-main multi-author SPA-navigation fixture mirrors live stale-script chrome
The watch-main multi-author SPA-navigation fixture MUST mirror a collab watch page reached by client-side navigation: `ytd-channel-name` hidden or absent, no `/@…` anchors under the owner renderer, player inject target present, and script `ytInitialData` that is not watch-shaped but whose `videoRenderer` or lockup entry for that video id carries the collab dialog. It MUST NOT invent owner `/@…` anchors or watch-shaped script data that live SPA navigation does not produce.

#### Scenario: SPA-navigation fixture has no owner author links and no watch-shaped script data
- **WHEN** the watch-main multi-author SPA-navigation fixture is loaded
- **THEN** `ytd-video-owner-renderer` / `#owner` has no `a[href*="/@"]` author link
- **AND** the fixture's script `ytInitialData` has no `currentVideoEndpoint` or `twoColumnWatchNextResults` for the current video

#### Scenario: SPA-navigation fixture scrapes co-authors via the from-page script dialog
- **WHEN** watch-main scrape runs against the SPA-navigation fixture with a matching watch `v=`
- **THEN** the result includes a video id, a non-empty title, and at least two distinct co-author aliases from the fixture's non-watch-shaped `ytInitialData`

#### Scenario: SPA-navigation fixture inject mounts the editable widget
- **WHEN** the watch-main handler runs on the SPA-navigation fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target

### Requirement: Incomplete scrape mounts inject-failure alert
When a surface handler has identified its inject-into element and scrape cannot produce mountable video data for that surface, the handler MUST mount an always-on inject-failure alert under that inject-into element. The alert MUST NOT be mounted when the inject-into element is not yet present. Successful scrape MUST continue to mount rating UI (`.rating-root`) as today.

#### Scenario: Alert mounts when inject-into exists but scrape fails
- **WHEN** a surface handler runs with its inject-into element present and scrape returns an incomplete result for that card or watch-main target
- **THEN** an inject-failure alert is present under that inject-into element
- **AND** no ratings `.rating-root` is mounted for that target from that failed scrape

#### Scenario: No alert when inject-into is missing
- **WHEN** a surface handler that uses a nested inject-into target runs and that inject-into element is absent
- **THEN** no inject-failure alert is mounted for that card

#### Scenario: Happy-path still mounts ratings
- **WHEN** a surface handler runs on that surface’s happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under that surface’s inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Inject-failure alert shows typed reason
The inject-failure alert MUST show a compact high-contrast mark (warning triangle) with a short on-screen reason label from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar, channel, channel-search, history, watch-playlist, and playlist MUST NOT use `missing-author` because those surfaces’ successful scrapes may be author-less when id/title are present. Collab home cards and collab search rows MUST NOT use `missing-author` when id/title scrape succeeds and authors cannot be resolved. Single-author home cards and single-author search rows MAY still use `missing-author`.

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

#### Scenario: History author-less mount does not report missing-author
- **WHEN** history scrape has a video id and title but no authors and the history handler runs with thumbnail inject-into present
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

### Requirement: Alert upgrades to ratings when scrape later succeeds
While only an inject-failure alert is present under an inject-into element, surface handlers MUST keep attempting scrape on later invocations. When scrape later succeeds for that target, the handler MUST remove the inject-failure alert and mount rating UI (`.rating-root`) under the same inject-into element. A mounted ratings `.rating-root` MUST suppress further inject attempts for non-watch-main targets.

#### Scenario: Later successful scrape replaces alert with ratings
- **WHEN** an inject-into element currently has only an inject-failure alert and a later handler invocation scrapes successfully for that target
- **THEN** the inject-failure alert is no longer present under that inject-into element
- **AND** a `.rating-root` is present under that inject-into element

#### Scenario: Ratings root still skips re-inject
- **WHEN** a non-watch-main surface handler runs again while its inject-into element already contains a ratings `.rating-root`
- **THEN** the handler does not mount a second `.rating-root` or an inject-failure alert for that target

### Requirement: Watch-main remounts its ratings widget when the video ID changes
Watch-main MUST scrape on every existing interval invocation, including while a `.rating-root` is mounted. On a successful scrape, it MUST mount ratings if no widget exists. If a widget is already mounted and the scrape returns a different `videoId`, the handler MUST unmount the existing widget and mount a new one with the current scrape data. A scrape with the same `videoId` MUST leave the mounted widget in place, even when its title or author metadata differs.

#### Scenario: Changed video ID remounts the widget
- **WHEN** a later watch-main invocation successfully scrapes a different `videoId` while a `.rating-root` is mounted under the player inject target
- **THEN** the previous `.rating-root` is removed and a new `.rating-root` is mounted for the new video
- **AND** exactly one `.rating-root` is present under the player inject target

#### Scenario: Same video ID keeps the mounted widget
- **WHEN** a later watch-main invocation successfully scrapes the same `videoId` as the mounted widget, even with different title or author metadata
- **THEN** the already mounted `.rating-root` remains in place
- **AND** exactly one `.rating-root` remains under the player inject target

### Requirement: Watch-main replaces mounted ratings when scrape fails
If a watch-main scrape fails while ratings are mounted, the handler MUST remove the ratings widget and mount the existing inject-failure alert for that target. The alert MUST remain eligible for retry and replacement by ratings on a later successful scrape.

#### Scenario: Failed navigation scrape replaces prior ratings
- **WHEN** YouTube client-side navigation occurs and a later watch-main scrape fails while the previous video's `.rating-root` is mounted
- **THEN** the previous `.rating-root` is removed and an inject-failure alert is present under the player inject target
- **AND** the previous video's review and author rating rows are no longer displayed

### Requirement: Channel featured video is a supported injection location
On a channel page (an `/@…` or `/channel/UC…` path), the featured video player at the top of the channel Home tab MUST be a supported injection location in addition to the channel lockup cards. The featured-video handler MUST reuse the channel surface's read-only widget and MUST NOT make the widget editable (non-watch contexts stay read-only). The featured-video widget MUST show video-rating UI and MUST NOT show author-average rating rows.

#### Scenario: Featured video present on channel Home
- **WHEN** the channel handler runs on a channel Home fixture that contains the featured-video player renderer
- **THEN** a `.rating-root` is present at the featured-video injection location

#### Scenario: Featured video widget is read-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** no editable rating controls are present in that widget, matching the channel-card widget behavior
- **AND** no author-average rating row is present under that `.rating-root`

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

### Requirement: Channel header is a supported author-rating injection location
On a channel page (`/@…` or `/channel/UC…`), the page header MUST be a supported injection location on every channel tab where `#page-header` is present. The header handler MUST read the page author from the live header display name and `.ytPageHeaderViewModelContentMetadata` `@handle` text. The alias MUST be that handle only, never a `UC…` id or a name-only invention. The header handler MUST be invocable without the content-script interval.

#### Scenario: Header handler mounts on a channel page with live header chrome
- **WHEN** the channel header handler runs on a channel fixture whose `#page-header` exposes a display name and live `@handle` text
- **THEN** a header author-rating widget is present under `#page-header`

#### Scenario: Header handler is callable without the interval
- **WHEN** the channel header handler is called once on that loaded fixture
- **THEN** header scrape and inject for that call do not require the content-script interval to be running

#### Scenario: Missing header skips inject
- **WHEN** the channel header handler runs and `#page-header` is absent
- **THEN** no header author-rating widget is mounted
- **AND** no inject-failure alert is mounted for the header

### Requirement: Channel header inject skips quietly when the handle is missing
When `#page-header` is present but the header cannot yield a display name plus usable `@handle`, the header handler MUST NOT mount a header author-rating widget and MUST NOT mount an inject-failure alert. If a header author-rating widget is already present, the handler MUST remove it.

#### Scenario: Unusable header identity skips without an alert
- **WHEN** the channel header handler runs on a channel fixture whose page header cannot yield a display name plus `@handle`
- **THEN** no header author-rating widget is present under `#page-header`
- **AND** no inject-failure alert is present under `#page-header`

#### Scenario: Later header miss removes a stale widget
- **WHEN** a header author-rating widget is already mounted and a later handler invocation cannot yield a display name plus `@handle`
- **THEN** that header author-rating widget is no longer present
- **AND** no inject-failure alert is present under `#page-header`

### Requirement: Channel header inject is idempotent and alias-aware
A mounted header author-rating widget for the current header alias MUST suppress a second header mount. If a later header-handler invocation finds a mounted header widget whose alias differs from the current header handle, the handler MUST replace that stale widget with one for the current alias.

#### Scenario: Second header inject does not duplicate the widget
- **WHEN** the channel header handler runs again while a header author-rating widget for the current alias is already present
- **THEN** `#page-header` still has exactly one header author-rating widget

#### Scenario: Header alias change replaces the stale widget
- **WHEN** a header author-rating widget is mounted for alias A and a later handler invocation reads header alias B
- **THEN** the header widget for alias A is no longer present
- **AND** a header author-rating widget for alias B is present under `#page-header`

### Requirement: Channel video widgets stay video-only
On a channel page, lockup-card, featured-video, and channel-search rating widgets MUST show video-rating UI and MUST NOT show author-average rating rows, including when the scraped authors have stored averages and including after a later author-review notification for a scraped alias. Channel card author scrape MUST stay unchanged. Channel-search scrape MUST stay author-less.

#### Scenario: Channel happy-path card does not show author averages
- **WHEN** the channel card handler runs on the channel happy-path fixture and the scraped author has a stored average
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Byline-less channel card does not show author averages
- **WHEN** the channel card handler runs on the no-card-author fixture and the header author has a stored average
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Featured video widget stays video-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Channel-search widget stays video-only
- **WHEN** the channel-search `.rating-root` is mounted on a channel search page
- **THEN** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Later author-review notification keeps a channel card video-only
- **WHEN** a channel card `.rating-root` is mounted with a stored average for a scraped alias and a later author-review notification arrives for that alias
- **THEN** no author-average rating row is present under that `.rating-root`

### Requirement: Channel search is a supported injection location
On a channel search pathname, each result row MUST be a supported video-rating injection location. The widget MUST be read-only and overlay the row thumbnail. Pathname MUST be exactly two segments (`/@…` then `search`) or three segments (`channel`, `UC…`, then `search`). Query strings MUST be ignored.

#### Scenario: Handle-form channel search path mounts ratings
- **WHEN** the channel-search handler runs on a channel-search fixture whose path is `/@…/search`
- **THEN** a `.rating-root` is present under that row’s thumbnail inject target

#### Scenario: Channel-id form channel search path mounts ratings
- **WHEN** the channel-search handler runs on a channel-search fixture whose path is `/channel/UC…/search`
- **THEN** a `.rating-root` is present under that row’s thumbnail inject target

#### Scenario: Channel search widget is read-only
- **WHEN** the channel-search `.rating-root` is mounted
- **THEN** no editable rating controls are present in that widget

### Requirement: Channel search scrape
Channel-search scrape MUST read video id and non-empty title from the row title `/watch?v=` link. Scrape MUST NOT take author identity from the byline, page chrome, header, or `ytInitialData`. Authors MUST stay empty. A title href that also carries extra query params such as `t=` MUST still yield the `v=` id.

#### Scenario: Channel search scrapes id and title without authors
- **WHEN** channel-search scrape runs on the channel-search happy-path fixture
- **THEN** the result includes the fixture’s video id and a non-empty title
- **AND** the authors list is empty

#### Scenario: Extra watch query params do not hide the video id
- **WHEN** channel-search scrape runs on a row whose title href is `/watch?v=<id>&t=64s`
- **THEN** the result includes that video id

### Requirement: Channel search fixture mirrors live chrome
The channel-search happy-path fixture MUST mirror live channel-search rows: a `ytd-video-renderer` with a title `/watch?v=` link and a `ytd-thumbnail` inject target. Collab chrome with no `/@…` author link MUST be allowed. The fixture MUST NOT invent author anchors that live collab rows do not render. The fixture must remain truncated and neutral content.

#### Scenario: Fixture exposes a search-shaped result row
- **WHEN** the channel-search happy-path fixture is loaded
- **THEN** a `ytd-video-renderer` with its title watch link and `ytd-thumbnail` is present in the DOM

#### Scenario: Fixture may omit collab author links
- **WHEN** the channel-search happy-path fixture is loaded as a collab-shaped row
- **THEN** that row has no `a[href*="/@"]` author link

### Requirement: Channel search incomplete scrape mounts a failure alert
When a channel-search row has a thumbnail inject target and scrape cannot produce a video id or title, the handler MUST mount an inject-failure alert on that thumbnail. The alert MUST NOT use `missing-author`. If the thumbnail is absent, the handler MUST NOT mount an alert for that row.

#### Scenario: Missing id or title shows an alert on the thumbnail
- **WHEN** the channel-search handler runs on a row with `ytd-thumbnail` present and scrape fails for missing video id or title
- **THEN** an inject-failure alert is present under that thumbnail
- **AND** no ratings `.rating-root` is mounted for that row

#### Scenario: Missing thumbnail skips the alert
- **WHEN** the channel-search handler runs on a row whose `ytd-thumbnail` is absent
- **THEN** no inject-failure alert is mounted for that row

### Requirement: History is a supported injection location
On pathname `/feed/history`, each regular history lockup MUST be a supported video-rating injection location. The widget MUST be read-only and overlay the lockup thumbnail. Query strings MUST be ignored. Shorts shelves and Shorts rows MUST NOT be injection locations.

#### Scenario: History path mounts ratings on a regular lockup
- **WHEN** the history handler runs on a history fixture whose path is `/feed/history`
- **THEN** a `.rating-root` is present under that lockup’s thumbnail inject target

#### Scenario: History widget is read-only
- **WHEN** the history `.rating-root` is mounted
- **THEN** no editable rating controls are present in that widget

#### Scenario: History handler skips Shorts chrome
- **WHEN** the history handler runs on a history page that contains a Shorts shelf or a Shorts row whose title href is `/shorts/…`
- **THEN** no `.rating-root` is mounted for that Shorts item

### Requirement: History scrape
History scrape MUST read video id and non-empty title from the lockup title `/watch?v=` link. Scrape MUST NOT take author identity from the byline, page chrome, or `ytInitialData`. Authors MUST stay empty. A title href that also carries extra query params such as `t=` MUST still yield the `v=` id.

#### Scenario: History scrapes id and title without authors
- **WHEN** history scrape runs on the history happy-path fixture
- **THEN** the result includes the fixture’s video id and a non-empty title
- **AND** the authors list is empty

#### Scenario: Extra watch query params do not hide the video id
- **WHEN** history scrape runs on a lockup whose title href is `/watch?v=<id>&t=64s`
- **THEN** the result includes that video id

### Requirement: History fixture mirrors live chrome
The history happy-path fixture MUST mirror live history lockups: a horizontal `yt-lockup-view-model` with a title `/watch?v=` link, a `yt-thumbnail-view-model` inject target, and a plain-text channel name. The fixture MUST NOT invent `/@…` author anchors that live history lockups do not render. The fixture must remain truncated and neutral content.

#### Scenario: Fixture exposes a history lockup
- **WHEN** the history happy-path fixture is loaded
- **THEN** a `yt-lockup-view-model` with its title watch link and `yt-thumbnail-view-model` is present in the DOM

#### Scenario: Fixture has no author alias link
- **WHEN** the history happy-path fixture is loaded
- **THEN** that lockup has no `a[href*="/@"]` author link

### Requirement: History incomplete scrape mounts a failure alert
When a history lockup has a thumbnail inject target and scrape cannot produce a video id or title, the handler MUST mount an inject-failure alert on that thumbnail. The alert MUST NOT use `missing-author`. If the thumbnail is absent, the handler MUST NOT mount an alert for that lockup.

#### Scenario: Missing id or title shows an alert on the thumbnail
- **WHEN** the history handler runs on a lockup with thumbnail inject-into present and scrape fails for missing video id or title
- **THEN** an inject-failure alert is present under that thumbnail
- **AND** no ratings `.rating-root` is mounted for that lockup

#### Scenario: Missing thumbnail skips the alert
- **WHEN** the history handler runs on a lockup whose thumbnail inject-into is absent
- **THEN** no inject-failure alert is mounted for that lockup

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

### Requirement: Watch-main supports live-page URLs
On pathname `/live/<video-id>`, watch-main MUST read the video ID from the pathname and MUST scrape and inject its editable rating widget using the existing watch-main DOM behavior. Query strings MUST be ignored, and existing `/watch?v=<video-id>` behavior MUST remain unchanged.

#### Scenario: Live-page scrape reads the pathname video ID
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/live/<video-id>` without a `v` query parameter
- **THEN** the result includes the pathname video ID, a non-empty title, and at least one author from the existing owner DOM scrape

#### Scenario: Live-page query strings do not affect scraping
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/live/<video-id>?t=7s`
- **THEN** the result includes the same pathname video ID and ignores the timestamp parameter

#### Scenario: Live-page injection mounts the editable widget
- **WHEN** the watch-main handler runs against the watch-main happy-path fixture at `/live/<video-id>`
- **THEN** a `.rating-root` is present under the watch-main inject target
- **AND** no inject-failure alert is present under that target

#### Scenario: Existing watch URLs keep their video ID source
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/watch?v=<video-id>`
- **THEN** the result continues to include the video ID from the `v` query parameter
