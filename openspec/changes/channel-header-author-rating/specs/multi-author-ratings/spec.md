# Spec Delta

## ADDED Requirements

### Requirement: Channel header loads the page author review once
On a channel page, the header author-rating widget MUST load the page author’s stored review once for that header mount. The handler MUST mount that widget after a successful header identity read even when the author has no stored review, `videoCount` 0, or `averageRating` null.

#### Scenario: Unrated page author still mounts the header widget
- **WHEN** the channel header handler runs for a readable header alias whose AuthorReview is missing, has `videoCount` 0, or has `averageRating` null
- **THEN** a header author-rating widget is present for that alias

### Requirement: Channel header shows the page author average once
When the header author has `videoCount` greater than 0, the widget MUST show an overview link for that alias. When that author also has a numeric `averageRating`, the widget MUST show that average. When `averageRating` is null, the widget MUST NOT display an author average. When the AuthorReview is missing or `videoCount` is 0, the widget MUST show neither the average nor the overview link.

#### Scenario: Rated page author shows average and overview link
- **WHEN** the channel header handler mounts for a header alias whose AuthorReview has `videoCount` greater than 0 and a numeric `averageRating`
- **THEN** the header widget displays that author’s average
- **AND** the header widget shows an overview link for that alias

#### Scenario: Skip-only page author shows overview without stars
- **WHEN** the channel header handler mounts for a header alias whose AuthorReview has `videoCount` greater than 0 and `averageRating` null
- **THEN** the header widget does not display an author average
- **AND** the header widget shows an overview link for that alias

#### Scenario: Unrated page author hides average and link
- **WHEN** the channel header handler mounts for a header alias with no AuthorReview, or with `videoCount` 0
- **THEN** the header widget does not display an author average
- **AND** the header widget does not show an overview link

#### Scenario: Header overview link opens that author
- **WHEN** the user activates the header overview link for alias A
- **THEN** the author overview for alias A is opened

### Requirement: Channel header widget is read-only
The channel header author-rating widget MUST stay read-only.

#### Scenario: Header widget is read-only
- **WHEN** the channel header author-rating widget is mounted
- **THEN** no editable rating controls are present in that widget

### Requirement: Channel header author rating updates in place
When a mounted channel header author-rating widget is notified that the AuthorReview for its header alias changed, it MUST refresh the displayed average and overview link according to the `videoCount` and numeric `averageRating` rules.

#### Scenario: Later rating reveals the header average
- **WHEN** a mounted header widget for alias A is showing no average and AuthorReview A later gains a numeric `averageRating` and `videoCount` greater than 0
- **THEN** the header widget displays that average
- **AND** the header widget shows an overview link for alias A

#### Scenario: Cleared average hides the header stars
- **WHEN** a mounted header widget for alias A is showing a numeric average and AuthorReview A later has `averageRating` null and `videoCount` greater than 0
- **THEN** the header widget no longer displays an author average
- **AND** the header widget still shows an overview link for alias A

#### Scenario: Last linked video gone hides average and link
- **WHEN** a mounted header widget for alias A later has no AuthorReview, or `videoCount` 0
- **THEN** the header widget no longer displays an author average
- **AND** the header widget no longer shows an overview link

### Requirement: Channel video widgets do not load author reviews
Channel lockup-card and featured-video rating widgets MUST NOT load AuthorReview records. They MAY keep scraped author aliases on the video scrape result. Home, search, and watch-main video widgets keep their existing author-review loading and display.

#### Scenario: Channel card inject does not look up author reviews
- **WHEN** a channel card scrape yields a video id, title, and at least one author alias
- **THEN** the readonly channel video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview for the scraped alias

#### Scenario: Later author-review notification does not restore channel card author rows
- **WHEN** a mounted channel card widget has a scraped author alias and a later author-review notification arrives for that alias
- **THEN** that widget still does not display author-average rows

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
- **THEN** scrape uses that header alias
- **AND** the channel card widget does not show author-average UI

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

### Requirement: Display all co-author averages on rating UI
When a home, search, watch-main, or watch-sidebar rating widget is given one or more author reviews, it MUST show each AuthorReview’s `averageRating` beside the video rating UI for that surface. Channel-page video widgets MUST show video rating UI and MUST NOT render author-average rows. When given no authors, a rating widget MUST show video rating UI and MUST NOT render author-average rows.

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
- **WHEN** a channel lockup-card or featured-video widget is shown for a video whose authors have stored averages
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered
