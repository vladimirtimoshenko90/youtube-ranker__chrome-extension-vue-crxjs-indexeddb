# Spec Delta

## ADDED Requirements

### Requirement: Search injects for multi-author videos
On the search surface, when a row is collab-shaped (multi-author chrome such as an avatar stack), search scrape MUST take co-author aliases from script `ytInitialData` `videoRenderer` collab dialog list items for that row’s video id when present. Collab search scrape MUST NOT take co-author aliases from row DOM `/@…` links, and MUST NOT invent handles from display names or from UC… ids. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab search scrape yields co-author aliases from ytInitialData
- **WHEN** search scrape runs on a collab-shaped search row and script `ytInitialData` lists co-authors with handle aliases in that video’s `videoRenderer` collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab search scrape keeps a non-ASCII dialog handle
- **WHEN** search scrape runs on a collab-shaped search row whose `ytInitialData` collab dialog lists a co-author subtitle handle with non-ASCII characters
- **THEN** the scrape result includes that handle as an author alias without a leading `@`

#### Scenario: Collab search scrape does not use a hidden thumbnail handle as the co-author list
- **WHEN** search scrape runs on a collab-shaped search row that also has a hidden `#channel-thumbnail` `/@…` href for one channel
- **THEN** the scrape result MUST NOT treat that single thumbnail handle as the row’s full co-author list

#### Scenario: Collab search row mounts readonly widget with scraped co-authors
- **WHEN** the search handler runs after a successful collab scrape that returned at least one co-author alias
- **THEN** the readonly search rating widget mounts for that row

### Requirement: Search collab mounts without authors when unresolved
When a collab-shaped search row scrape has a video id and non-empty title but no resolvable authors, scrape MUST succeed with an empty authors list. The search handler MUST mount the readonly rating widget and MUST NOT mount an inject-failure alert for missing authors. Search remains display-only; author-less saves stay forbidden.

#### Scenario: Collab search scrape returns empty authors when JSON misses
- **WHEN** search scrape runs on a collab-shaped search row with video id/title, and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Collab search mounts readonly video widget with empty authors
- **WHEN** the search handler runs after a successful collab scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that row
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that row

### Requirement: Single-author search rows still require a DOM author
A single-author shaped search row that has a video id and title but no DOM `/@…` author alias MUST fail scrape. The search handler MUST NOT mount the rating widget for that row.

#### Scenario: Single-author search row without /@ still skips inject
- **WHEN** search scrape runs on a single-author shaped search row with video id/title and no DOM `/@…` author link
- **THEN** scrape fails with `missing-author`
- **AND** the search rating widget is not mounted for that row
- **AND** an inject-failure alert with reason `missing-author` is mounted for that row

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
Watch-main MUST require at least one author alias to mount; otherwise MUST NOT mount. Single-author home cards MUST require at least one DOM `/@…` author alias to mount. Single-author search rows MUST require at least one DOM `/@…` author alias to mount. Search MUST classify single vs multi: single-author rows MUST use DOM `/@…` only; collab rows MUST use `ytInitialData` `videoRenderer` collab dialog aliases; empty authors after id/title success on collab search rows use the search collab author-less mount requirement. Home MUST classify single vs multi: single-author cards MUST use DOM `/@…` only; collab cards MUST use `ytInitialData` lockup collab dialog aliases; empty authors after id/title success on collab home cards use the home collab author-less mount requirement. Channel MUST classify single vs multi, then use a card DOM `/@…` link (single, with channel page header name + live `.ytPageHeaderViewModelContentMetadata` `@handle` when the card byline is absent) or `ytInitialData` lockup collab dialog aliases (multi); empty authors after id/title success use the channel author-less mount requirement. Watch-main keeps its classify-then-route rule. Watch-sidebar author-less mount stays separate. Storage MUST reject zero-author saves.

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

#### Scenario: Search single-author ignores ytInitialData for author identity
- **WHEN** search row chrome is single-author shaped and exposes a DOM `/@…` author link (and optionally script `ytInitialData` also lists co-authors for that video id)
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
- **WHEN** a single-author search scrape, or a single-author home scrape, yields a video id/title but no author `/@…` alias
- **THEN** the rating widget is not mounted for that item under the current rule

#### Scenario: Watch-main skips inject when neither DOM nor ytInitialData yields authors
- **WHEN** watch-main scrape runs for the current `v=` and the classified author path (single → DOM `/@…`, multi → watch-shaped `ytInitialData` collab dialog) yields no aliases
- **THEN** scrape yields no authors and the watch-main rating widget is not mounted

#### Scenario: Author-less save remains rejected
- **WHEN** a rate or skip save is attempted with an empty authors list
- **THEN** storage rejects the save
