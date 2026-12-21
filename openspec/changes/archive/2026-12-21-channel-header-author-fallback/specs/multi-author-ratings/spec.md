# Spec Delta

## ADDED Requirements

### Requirement: Channel single-author cards may use the page header author
On the channel surface, when a card is single-author shaped and has no card DOM `/@…` author link, channel scrape MUST take one author from the channel page header: display name plus live `@handle` text in `.ytPageHeaderViewModelContentMetadata`. The alias MUST be that handle only, without a leading `@` and without a YouTube channel id (`UC…`). Header fallback MUST NOT run on collab-shaped cards and MUST NOT invent an alias from a display name alone.

#### Scenario: Single-author card without byline uses header handle
- **WHEN** channel scrape runs on a single-author shaped card with video id/title, no card DOM `/@…` author link, and the channel page header exposes a display name and `@handle` text
- **THEN** the scrape result includes that video id, a non-empty title, and one author whose alias matches the header handle and whose name matches the header display name

#### Scenario: Compact live header counts do not change the handle alias
- **WHEN** channel scrape runs on a single-author shaped card with no card DOM `/@…` author link, and the channel page header ContentMetadata `textContent` joins the `@handle` directly to a subscriber or video count digit
- **THEN** the scrape result includes one author whose alias matches that header handle only

#### Scenario: Views/age card row is a byline miss
- **WHEN** channel scrape runs on a single-author shaped card whose first metadata row is views/age text and the card has no DOM `/@…` author link, and the channel page header exposes a display name and `@handle`
- **THEN** scrape uses the header handle as the card author

#### Scenario: Header fallback does not apply to collab cards
- **WHEN** channel scrape runs on a collab-shaped channel card with no DOM `/@…` author link and the page header also exposes a channel `@handle`
- **THEN** scrape MUST NOT use the header handle as the card’s co-author list

#### Scenario: Single-author card byline wins when header handle differs
- **WHEN** channel scrape runs on a single-author shaped card whose DOM `/@…` alias and name differ from the channel page header handle and display name
- **THEN** the scrape result includes one author whose alias and name match the card byline, not the header

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
Home, search, and watch-main MUST require at least one author alias to mount; otherwise MUST NOT mount. Home and search MUST use DOM `/@…` only (no UC…, channel-page meta, `/channel/UC…`, or `ytInitialData`). Channel MUST classify single vs multi, then use a card DOM `/@…` link (single, with channel page header name + live `.ytPageHeaderViewModelContentMetadata` `@handle` when the card byline is absent) or `ytInitialData` lockup collab dialog aliases (multi); empty authors after id/title success use the channel author-less mount requirement. Watch-main keeps its classify-then-route rule. Watch-sidebar author-less mount stays separate. Storage MUST reject zero-author saves.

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
- **THEN** scrape uses that header alias so the readonly widget can show author-average UI when that author has a stored average

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus an author `/@…` alias from explicit DOM
- **THEN** the readonly rating widget may mount for that card using that alias

#### Scenario: No scrapable author skips inject for now
- **WHEN** a home or search scrape yields a video id/title but no author `/@…` alias
- **THEN** the rating widget is not mounted for that item under the current rule

#### Scenario: Watch-main skips inject when neither DOM nor ytInitialData yields authors
- **WHEN** watch-main scrape runs for the current `v=` and the classified author path (single → DOM `/@…`, multi → watch-shaped `ytInitialData` collab dialog) yields no aliases
- **THEN** scrape yields no authors and the watch-main rating widget is not mounted

#### Scenario: Author-less save remains rejected
- **WHEN** a rate or skip save is attempted with an empty authors list
- **THEN** storage rejects the save

### Requirement: Channel mounts without authors when unresolved
When channel scrape has a video id and non-empty title but the classified author path still yields no aliases — single-author card DOM `/@…` and channel header both miss, or collab `ytInitialData` misses — scrape MUST succeed with an empty authors list. The channel handler MUST mount the readonly rating widget for that card and MUST NOT mount an inject-failure alert for missing authors. Channel remains display-only; author-less saves stay forbidden.

#### Scenario: Channel scrape returns empty authors when JSON and DOM miss
- **WHEN** channel scrape runs on a card with video id/title, collab-shaped with no usable `ytInitialData` collab dialog aliases, or single-author shaped with no card DOM `/@…` author link and no usable channel header name + `@handle`
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Channel mounts readonly video widget with empty authors
- **WHEN** the channel handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that card
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that card
