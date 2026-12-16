# Spec Delta

## ADDED Requirements

### Requirement: Watch-sidebar injects without authors
Watch-sidebar scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly watch-sidebar rating widget MUST mount. Watch-sidebar remains display-only; author-less saves stay forbidden.

#### Scenario: Sidebar scrape ignores author chrome
- **WHEN** watch-sidebar scrape runs on a related lockup that has video id/title and a channel display name without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Sidebar mounts readonly video widget with empty authors
- **WHEN** the watch-sidebar handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that card
- **AND** author-average rating rows are not shown for that mount

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
On home, search, watch-main, and channel, a DOM `/@…` author alias is required to mount the rating widget; otherwise it MUST NOT mount. Author identity MUST NOT use UC… ids, channel-page meta, `/channel/UC…`, or `ytInitialData`. Watch-sidebar author-less mount is specified separately. Storage MUST still reject zero-author saves.

#### Scenario: Readonly card with scrapable author mounts
- **WHEN** a home, search, or channel card scrape yields a video id/title and at least one author alias from a `/@…` link
- **THEN** the readonly rating widget may mount for that card

#### Scenario: Alias from /@ handle when DOM lacks channel href
- **WHEN** a readonly card’s visible author chrome has a `/@…` handle and display name but no `/channel/UC…` href, `meta[itemprop=channelId]`, or `/channel/UC…` path
- **THEN** scrape uses that alias so the widget can mount under the author-required rule

#### Scenario: Watch-main ignores ytInitialData for author identity
- **WHEN** watch-main DOM exposes author `/@…` aliases (and optionally script `ytInitialData` also lists channel ids)
- **THEN** scrape uses the DOM aliases only and MUST NOT take author identity from `ytInitialData`

#### Scenario: Home ignores ytInitialData for author identity
- **WHEN** home card DOM has a `/@…` author link (and optionally script `ytInitialData` has a lockup `browseId` for that card’s video id)
- **THEN** scrape uses the DOM alias and MUST NOT take author identity from `ytInitialData`

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus an author `/@…` alias from explicit DOM
- **THEN** the readonly rating widget may mount for that card using that alias

#### Scenario: No scrapable author skips inject for now
- **WHEN** a home, search, watch-main, or channel scrape yields a video id/title but no author `/@…` alias
- **THEN** the rating widget is not mounted for that item under the current rule

#### Scenario: Author-less save remains rejected
- **WHEN** a rate or skip save is attempted with an empty authors list
- **THEN** storage rejects the save

### Requirement: Display all co-author averages on rating UI
When the rating widget is given one or more author reviews, it MUST show each AuthorReview’s `averageRating` beside the video rating UI for that surface. When given no authors, it MUST show video rating UI and MUST NOT render author-average rows.

#### Scenario: Collab card shows every author average
- **WHEN** a video with authors A and B is shown on an inject or watch surface and both authors have stored averages
- **THEN** the UI displays A’s average and B’s average

#### Scenario: Single-author card shows one average
- **WHEN** a video with exactly one author is shown and that author has a stored average
- **THEN** the UI displays that one author average

#### Scenario: Empty authors omit author-average UI
- **WHEN** the rating widget is mounted with an empty authors list
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered
