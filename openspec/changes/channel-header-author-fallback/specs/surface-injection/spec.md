# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Scrape sources are explicit and ordered
Scrape MUST use explicit page sources only: rendered DOM, plus classify-then-route `ytInitialData` authors on watch-main and channel as below. Home and search authors MUST come from DOM `/@…` only. Watch-main: single → owner DOM `/@…`; multi → watch-shaped owner collab dialog aliases. Channel cards: single → card DOM `/@…` link, then channel page header display name + live `.ytPageHeaderViewModelContentMetadata` `@handle` text when the card byline is absent; multi → lockup collab dialog aliases for that video id. Search and watch-sidebar MUST NOT use `ytInitialData` for author identity. Scrape MUST NOT use Polymer `.data` / `__data`.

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
- **WHEN** home scrape runs for a card with no `/@…` author link in the card DOM, but script `ytInitialData` contains a lockup for that video’s `contentId` with a `browseId`
- **THEN** the scrape result MUST NOT take author identity from `ytInitialData`

#### Scenario: Search and sidebar do not parse ytInitialData
- **WHEN** search or watch-sidebar scrape runs
- **THEN** that scrape does not use script `ytInitialData` to supply video or author fields

#### Scenario: Hidden polymer payloads are not scraped
- **WHEN** a surface scrape runs and a custom element carries author channel ids or handles only on `.data` / `__data`
- **THEN** scrape does not treat that payload as an author source
