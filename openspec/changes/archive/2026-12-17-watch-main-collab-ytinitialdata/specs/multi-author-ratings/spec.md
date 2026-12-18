# Spec Delta

## MODIFIED Requirements

### Requirement: Watch-main injects for multi-author videos
On the watch main surface, when the page is collab-shaped (classic `ytd-channel-name` missing or hidden), the system MUST still show the editable video rating widget and use co-author aliases from watch-shaped script `ytInitialData` owner collab dialog list items when saving. Collab watch-main MUST NOT take co-author aliases from owner DOM `/@…` links. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab watch scrape yields all co-author aliases
- **WHEN** watch-main scrape runs on a collab-shaped watch page (classic channel-name hidden or absent) and watch-shaped script `ytInitialData` lists co-authors with handle aliases in the owner collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab watch scrape yields aliases from ytInitialData when owner DOM has no /@
- **WHEN** watch-main scrape runs on a collab watch page whose owner chrome has no `/@…` author href (classic channel-name hidden; attributed owner label is a non-href button) and watch-shaped script `ytInitialData` lists co-authors with handle aliases in the owner collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab watch page shows editable widget
- **WHEN** the user opens a collab-shaped watch URL whose co-authors are scrapable via the watch-main `ytInitialData` collab path
- **THEN** the editable watch-main video rating widget is present
- **AND** saving a rating associates the video with each scraped co-author alias in `authorAliases`

### Requirement: Inject expects scrapable authors (current default)
On home, search, watch-main, and channel, at least one author alias is required to mount the rating widget; otherwise it MUST NOT mount. Home, search, and channel MUST take author identity only from explicit DOM `/@…` links and MUST NOT use UC… ids, channel-page meta, `/channel/UC…`, or `ytInitialData`. Watch-main MUST classify owner chrome as single- or multi-author, then take authors from owner DOM `/@…` only when single-author, or from watch-shaped `ytInitialData` collab dialog aliases only when multi-author. Watch-sidebar author-less mount is specified separately. Storage MUST still reject zero-author saves.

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

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus an author `/@…` alias from explicit DOM
- **THEN** the readonly rating widget may mount for that card using that alias

#### Scenario: No scrapable author skips inject for now
- **WHEN** a home, search, or channel scrape yields a video id/title but no author `/@…` alias
- **THEN** the rating widget is not mounted for that item under the current rule

#### Scenario: Watch-main skips inject when neither DOM nor ytInitialData yields authors
- **WHEN** watch-main scrape runs for the current `v=` and the classified author path (single → DOM `/@…`, multi → watch-shaped `ytInitialData` collab dialog) yields no aliases
- **THEN** scrape yields no authors and the watch-main rating widget is not mounted

#### Scenario: Author-less save remains rejected
- **WHEN** a rate or skip save is attempted with an empty authors list
- **THEN** storage rejects the save
