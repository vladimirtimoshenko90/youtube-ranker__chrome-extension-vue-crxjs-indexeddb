# Spec Delta

## ADDED Requirements

### Requirement: Home injects for multi-author videos
On the home surface, when a card is collab-shaped (multi-author chrome such as an avatar stack), home scrape MUST take a card DOM `/@…` author alias when present. When that card has no DOM `/@…` author link, scrape MUST take co-author aliases from script `ytInitialData` lockup collab dialog list items for that card’s video id when present. Collab home scrape MUST NOT invent handles from display names or from UC… ids. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab home scrape yields co-author aliases from ytInitialData
- **WHEN** home scrape runs on a collab-shaped home card with no DOM `/@…` author link and script `ytInitialData` lists co-authors with handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab home scrape uses a card /@ alias when present
- **WHEN** home scrape runs on a collab-shaped home card whose DOM has a `/@…` author link
- **THEN** the scrape result includes that DOM alias
- **AND** scrape MUST NOT take author identity from `ytInitialData` for that card

#### Scenario: Collab home card mounts readonly widget with scraped co-authors
- **WHEN** the home handler runs after a successful collab scrape that returned at least one co-author alias
- **THEN** the readonly home rating widget mounts for that card

### Requirement: Home collab mounts without authors when unresolved
When a collab-shaped home card scrape has a video id and non-empty title but no resolvable authors, scrape MUST succeed with an empty authors list. The home handler MUST mount the readonly rating widget and MUST NOT mount an inject-failure alert for missing authors. Home remains display-only; author-less saves stay forbidden.

#### Scenario: Collab home scrape returns empty authors when JSON and DOM miss
- **WHEN** home scrape runs on a collab-shaped home card with video id/title, no DOM `/@…` author link, and script `ytInitialData` absent or with no usable collab dialog aliases for that video id
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Collab home mounts readonly video widget with empty authors
- **WHEN** the home handler runs after a successful collab scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that card
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that card

### Requirement: Single-author home cards still require a DOM author
A single-author shaped home card that has a video id and title but no DOM `/@…` author alias MUST fail scrape. The home handler MUST NOT mount the rating widget for that card.

#### Scenario: Single-author home card without /@ still skips inject
- **WHEN** home scrape runs on a single-author shaped home card with video id/title and no DOM `/@…` author link
- **THEN** scrape fails with `missing-author`
- **AND** the home rating widget is not mounted for that card
- **AND** an inject-failure alert with reason `missing-author` is mounted for that card

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
Search and watch-main MUST require at least one author alias to mount; otherwise MUST NOT mount. Single-author home cards MUST require at least one DOM `/@…` author alias to mount. Search MUST use DOM `/@…` only (no UC…, channel-page meta, `/channel/UC…`, or `ytInitialData`). Home MUST classify single vs multi: single-author cards MUST use DOM `/@…` only; collab cards MUST use a card DOM `/@…` alias when present, otherwise `ytInitialData` lockup collab dialog aliases; empty authors after id/title success on collab home cards use the home collab author-less mount requirement. Channel MUST classify single vs multi, then use a card DOM `/@…` link (single, with channel page header name + live `.ytPageHeaderViewModelContentMetadata` `@handle` when the card byline is absent) or `ytInitialData` lockup collab dialog aliases (multi); empty authors after id/title success use the channel author-less mount requirement. Watch-main keeps its classify-then-route rule. Watch-sidebar author-less mount stays separate. Storage MUST reject zero-author saves.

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
- **WHEN** home card DOM has a `/@…` author link (and optionally script `ytInitialData` has a lockup `browseId` for that card’s video id)
- **THEN** scrape uses the DOM alias and MUST NOT take author identity from `ytInitialData`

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
