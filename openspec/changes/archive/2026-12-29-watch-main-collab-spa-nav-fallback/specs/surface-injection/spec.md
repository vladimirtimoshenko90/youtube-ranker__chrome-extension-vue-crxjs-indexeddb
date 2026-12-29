# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
