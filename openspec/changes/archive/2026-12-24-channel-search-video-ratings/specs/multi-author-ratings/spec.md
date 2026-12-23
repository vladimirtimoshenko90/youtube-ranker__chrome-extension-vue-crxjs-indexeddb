# Spec Delta

## ADDED Requirements

### Requirement: Channel-search injects without authors
Channel-search scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly channel-search rating widget MUST mount. Channel-search remains display-only; author-less saves stay forbidden.

#### Scenario: Channel-search scrape ignores author chrome
- **WHEN** channel-search scrape runs on a result row that has video id/title and a channel display name without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Channel-search mounts readonly video widget with empty authors
- **WHEN** the channel-search handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that row
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that row

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
Search and watch-main MUST require at least one author alias to mount; otherwise MUST NOT mount. Single-author home cards MUST require at least one DOM `/@…` author alias to mount. Search MUST use DOM `/@…` only (no UC…, channel-page meta, `/channel/UC…`, or `ytInitialData`). Home MUST classify single vs multi: single-author cards MUST use DOM `/@…` only; collab cards MUST use `ytInitialData` lockup collab dialog aliases; empty authors after id/title success on collab home cards use the home collab author-less mount requirement. Channel MUST classify single vs multi, then use a card DOM `/@…` link (single, with channel page header name + live `.ytPageHeaderViewModelContentMetadata` `@handle` when the card byline is absent) or `ytInitialData` lockup collab dialog aliases (multi); empty authors after id/title success use the channel author-less mount requirement. Watch-main keeps its classify-then-route rule. Watch-sidebar and channel-search author-less mounts stay separate. Storage MUST reject zero-author saves.

#### Scenario: Readonly card with scrapable author mounts
- **WHEN** a home, search, or channel card scrape yields a video id/title and at least one author alias from a `/@…` link
- **THEN** the readonly rating widget may mount for that card

#### Scenario: Alias from /@ handle when DOM lacks channel href
- **WHEN** a readonly card’s visible author chrome has a `/@…` handle and display name but no `/channel/UC…` href, `meta[itemprop=channelId]`, or `/channel/UC…` path
- **THEN** scrape uses that alias so the widget can mount under the author-required rule

#### Scenario: Watch-main ignores ytInitialData for author identity
- **WHEN** watch-main owner chrome is single-author shaped (classic channel-name present and not hidden) and exposes author `/@…` aliases (and optionally script `ytInitialData` also lists co-authors)
- **THEN** scrape uses the DOM aliases only and MUST NOT take author identity from `ytInitialData`

#### Scenario: Home ignores ytInitialData for author identity
- **WHEN** home card chrome is single-author shaped and exposes a DOM `/@…` author link (and optionally script `ytInitialData` also lists co-authors for that video id)
- **THEN** scrape uses the DOM alias only and MUST NOT take author identity from `ytInitialData`

#### Scenario: Channel single-author ignores ytInitialData for author identity
- **WHEN** channel card chrome is single-author shaped and exposes a DOM `/@…` author link (and optionally script `ytInitialData` also lists co-authors for that video id)
- **THEN** scrape uses the DOM alias only and MUST NOT take author identity from `ytInitialData`

#### Scenario: Channel single-author uses header handle after card byline miss
- **WHEN** channel card chrome is single-author shaped, the card has no DOM `/@…` author link, and the channel page header exposes a display name and `@handle` text
- **THEN** scrape uses that header alias
- **AND** the channel card widget does not show author-average UI

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus an author `/@…` alias from explicit DOM
- **THEN** the readonly rating widget may mount for that card using that alias

#### Scenario: No scrapable author skips inject for now
- **WHEN** a search scrape, or a single-author home scrape, yields a video id/title but no author `/@…` alias
- **THEN** the rating widget is not mounted for that item under the current rule

#### Scenario: Watch-main skips inject when neither DOM nor ytInitialData yields authors
- **WHEN** watch-main scrape runs for the current `v=` and the classified author path (single → DOM `/@…`, multi → watch-shaped `ytInitialData` collab dialog) yields no aliases
- **THEN** scrape yields no authors and the watch-main rating widget is not mounted

#### Scenario: Author-less save remains rejected
- **WHEN** a rate or skip save is attempted with an empty authors list
- **THEN** storage rejects the save

### Requirement: Display all co-author averages on rating UI
When a home, search, watch-main, or watch-sidebar rating widget is given one or more author reviews, it MUST show each AuthorReview’s `averageRating` beside the video rating UI for that surface. Channel-page video widgets, including channel-search widgets, MUST show video rating UI and MUST NOT render author-average rows. When given no authors, a rating widget MUST show video rating UI and MUST NOT render author-average rows.

#### Scenario: Collab card shows every author average
- **WHEN** a video with authors A and B is shown on a home, search, or watch surface and both authors have stored averages
- **THEN** the UI displays A’s average and B’s average

#### Scenario: Single-author card shows one average
- **WHEN** a video with exactly one author is shown on a home, search, or watch surface and that author has a stored average
- **THEN** the UI displays that one author average

#### Scenario: Empty authors omit author-average UI
- **WHEN** the rating widget is mounted with an empty authors list
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered

#### Scenario: Channel video widget omits author averages
- **WHEN** a channel lockup-card, featured-video, or channel-search widget is shown for a video whose authors have stored averages
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered

### Requirement: Channel video widgets do not load author reviews
Channel lockup-card, featured-video, and channel-search rating widgets MUST NOT load AuthorReview records. They MAY keep scraped author aliases on the video scrape result. Home, search, and watch-main video widgets keep their existing author-review loading and display.

#### Scenario: Channel card inject does not look up author reviews
- **WHEN** a channel card scrape yields a video id, title, and at least one author alias
- **THEN** the readonly channel video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview for the scraped alias

#### Scenario: Channel-search inject does not look up author reviews
- **WHEN** a channel-search scrape yields a video id and title with an empty authors list
- **THEN** the readonly channel-search video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview

#### Scenario: Later author-review notification does not restore channel card author rows
- **WHEN** a mounted channel card widget has a scraped author alias and a later author-review notification arrives for that alias
- **THEN** that widget still does not display author-average rows
