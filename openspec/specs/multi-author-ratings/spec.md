# multi-author-ratings Specification

## Purpose

Defines how video ratings attach to one or more YouTube authors, how the author directory is maintained, and how each author’s average rating is computed and shown on inject and overview surfaces.

## Requirements

### Requirement: Video rating belongs to all listed authors
When the user saves a non-skipped rating for a video with one or more authors, the system MUST store that rating once on a VideoReview and associate every provided author alias with that VideoReview via `authorAliases`.

#### Scenario: Single-author video rating
- **WHEN** the user rates a video that has exactly one author alias and saves
- **THEN** that VideoReview is stored with rating and that one alias in `authorAliases`

#### Scenario: Multi-author video rating
- **WHEN** the user rates a video that has multiple author aliases and saves
- **THEN** that VideoReview is stored with rating and all of those aliases in `authorAliases`

### Requirement: Protective author upsert on video save
When a video rating or skip is saved with a list of authors, for each author the system MUST create the AuthorReview keyed by `alias` if it does not exist, and MUST update that AuthorReview’s stored `name` from the provided scrape data when the author already exists. Alias is the primary key and MUST NOT be treated as a mutable denormalized field on an existing row.

#### Scenario: First rating creates missing authors
- **WHEN** the user rates a video listing authors with aliases A and B and neither AuthorReview exists in storage
- **THEN** AuthorReview records keyed by A and B are created with the provided name for each

#### Scenario: Later rating refreshes mutable author fields
- **WHEN** AuthorReview A already exists with an old name and the user saves a rating on a video that lists A with a new scraped name
- **THEN** AuthorReview A’s stored name is updated to the scraped value

### Requirement: Overview lists authors independently
The system MUST be able to list all AuthorReviews that have at least one linked rated or skipped VideoReview without requiring VideoReviews to be nested under a single AuthorReview.

#### Scenario: Overview shows co-authors after one collab rating
- **WHEN** the user has rated only one multi-author video listing authors A and B
- **THEN** the overview author list includes both A and B

### Requirement: Timestamps on videos and authors
The system MUST persist a `lastUpdated` timestamp on each VideoReview when its rating/skip state is saved. An AuthorReview's `lastUpdated` MUST be derived from its linked VideoReviews: it MUST equal the newest `lastUpdated` among the VideoReviews listing that author's alias in `authorAliases`, and MUST follow that value whenever the linked set changes. An author's video list MUST be orderable by VideoReview `lastUpdated`.

#### Scenario: Video lastUpdated set on save
- **WHEN** the user saves a rating or skip for a video
- **THEN** that VideoReview has a `lastUpdated` timestamp for that save

#### Scenario: Author lastUpdated refreshed on linked save
- **WHEN** the user saves a rating for a video listing author A
- **THEN** AuthorReview A has a `lastUpdated` equal to that video's `lastUpdated`

#### Scenario: Author videos sorted by lastUpdated
- **WHEN** the user views an author's video list that includes two VideoReviews with different `lastUpdated` values
- **THEN** the VideoReviews are shown ordered by `lastUpdated` (most recently updated first)

#### Scenario: Author lastUpdated derives from newest linked video
- **WHEN** author A's linked videos have `lastUpdated` values where the newest is T
- **THEN** AuthorReview A's `lastUpdated` is T

#### Scenario: Deleting an older video keeps the author's position
- **WHEN** the user deletes one of author A's videos whose `lastUpdated` is older than A's newest remaining video
- **THEN** AuthorReview A's `lastUpdated` still equals the newest remaining video's `lastUpdated` and A does not move to the top of the author list

### Requirement: Watch-main injects for multi-author videos
On the watch main surface, when the page is collab-shaped (classic `ytd-channel-name` missing or hidden), the system MUST still show the editable video rating widget and use co-author aliases from script `ytInitialData` collab dialog list items when saving. The watch-shaped owner collab dialog is the primary source; when it is absent or yields no aliases — the SPA-navigation case where the page's script `ytInitialData` belongs to the page the user navigated from — collab dialog list items for the current video id in that script's `videoRenderer` or lockup entries MUST be used as a fallback. Collab watch-main MUST NOT take co-author aliases from owner DOM `/@…` links. Aliases MUST NOT be YouTube channel ids (`UC…`).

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

#### Scenario: Collab watch scrape after SPA navigation falls back to the from-page script data
- **WHEN** watch-main scrape runs on a collab-shaped watch page reached by client-side navigation, script `ytInitialData` is not watch-shaped for the current video (no owner collab dialog), and that script's `videoRenderer` or lockup entry for the current video id lists co-authors with handle aliases in its collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

### Requirement: Channel injects for multi-author videos
On the channel surface, when a card is collab-shaped (multi-author chrome such as an avatar stack and no per-author DOM `/@…` author link), channel scrape MUST take co-author aliases from script `ytInitialData` lockup collab dialog list items for that card’s video id when present. Collab channel scrape MUST NOT take co-author aliases from inventing handles from display names or from UC… ids. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab channel scrape yields co-author aliases from ytInitialData
- **WHEN** channel scrape runs on a collab-shaped channel card with no DOM `/@…` author link and script `ytInitialData` lists co-authors with handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab channel card mounts readonly widget with scraped co-authors
- **WHEN** the channel handler runs after a successful collab scrape that returned at least one co-author alias
- **THEN** the readonly channel rating widget mounts for that card

### Requirement: Home injects for multi-author videos
On the home surface, when a card is collab-shaped (multi-author chrome such as an avatar stack), home scrape MUST take co-author aliases from script `ytInitialData` lockup collab dialog list items for that card’s video id when present. Collab home scrape MUST NOT take co-author aliases from card DOM `/@…` links, and MUST NOT invent handles from display names or from UC… ids. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab home scrape yields co-author aliases from ytInitialData
- **WHEN** home scrape runs on a collab-shaped home card and script `ytInitialData` lists co-authors with handle aliases in that video’s lockup collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab home card mounts readonly widget with scraped co-authors
- **WHEN** the home handler runs after a successful collab scrape that returned at least one co-author alias
- **THEN** the readonly home rating widget mounts for that card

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

### Requirement: Inject expects scrapable authors (current default)
Watch-main MUST require at least one author alias to mount; otherwise MUST NOT mount. Single-author home cards MUST require at least one DOM `/@…` author alias to mount. Single-author search rows MUST require at least one DOM `/@…` author alias to mount. Search MUST classify single vs multi: single-author rows MUST use DOM `/@…` only; collab rows MUST use `ytInitialData` `videoRenderer` collab dialog aliases; empty authors after id/title success on collab search rows use the search collab author-less mount requirement. Home MUST classify single vs multi: single-author cards MUST use DOM `/@…` only; collab cards MUST use `ytInitialData` lockup collab dialog aliases; empty authors after id/title success on collab home cards use the home collab author-less mount requirement. Channel MUST classify single vs multi, then use a card DOM `/@…` link (single, with channel page header name + live `.ytPageHeaderViewModelContentMetadata` `@handle` when the card byline is absent) or `ytInitialData` lockup collab dialog aliases (multi); empty authors after id/title success use the channel author-less mount requirement. Watch-main keeps its classify-then-route rule. Watch-sidebar, channel-search, history, watch-playlist, and playlist author-less mounts stay separate. Storage MUST reject zero-author saves.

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

### Requirement: Watch-sidebar injects without authors
Watch-sidebar scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly watch-sidebar rating widget MUST mount. Watch-sidebar remains display-only; author-less saves stay forbidden.

#### Scenario: Sidebar scrape ignores author chrome
- **WHEN** watch-sidebar scrape runs on a related lockup that has video id/title and a channel display name without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Sidebar mounts readonly video widget with empty authors
- **WHEN** the watch-sidebar handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that card
- **AND** author-average rating rows are not shown for that mount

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

### Requirement: History injects without authors
History scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly history rating widget MUST mount. History remains display-only; author-less saves stay forbidden.

#### Scenario: History scrape ignores author chrome
- **WHEN** history scrape runs on a lockup that has video id/title and a channel display name without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: History mounts readonly video widget with empty authors
- **WHEN** the history handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that lockup
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that lockup

### Requirement: History video widgets do not load author reviews
History rating widgets MUST NOT load AuthorReview records. Home, search, and watch-main video widgets keep their existing author-review loading and display.

#### Scenario: History inject does not look up author reviews
- **WHEN** a history scrape yields a video id and title with an empty authors list
- **THEN** the readonly history video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview

### Requirement: Home collab mounts without authors when unresolved
When a collab-shaped home card scrape has a video id and non-empty title but no resolvable authors, scrape MUST succeed with an empty authors list. The home handler MUST mount the readonly rating widget and MUST NOT mount an inject-failure alert for missing authors. Home remains display-only; author-less saves stay forbidden.

#### Scenario: Collab home scrape returns empty authors when JSON misses
- **WHEN** home scrape runs on a collab-shaped home card with video id/title, and script `ytInitialData` is absent or has no usable collab dialog aliases for that video id
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Collab home mounts readonly video widget with empty authors
- **WHEN** the home handler runs after a successful collab scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that card
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that card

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

### Requirement: Single-author home cards still require a DOM author
A single-author shaped home card that has a video id and title but no DOM `/@…` author alias MUST fail scrape. The home handler MUST NOT mount the rating widget for that card.

#### Scenario: Single-author home card without /@ still skips inject
- **WHEN** home scrape runs on a single-author shaped home card with video id/title and no DOM `/@…` author link
- **THEN** scrape fails with `missing-author`
- **AND** the home rating widget is not mounted for that card
- **AND** an inject-failure alert with reason `missing-author` is mounted for that card

### Requirement: Single-author search rows still require a DOM author
A single-author shaped search row that has a video id and title but no DOM `/@…` author alias MUST fail scrape. The search handler MUST NOT mount the rating widget for that row.

#### Scenario: Single-author search row without /@ still skips inject
- **WHEN** search scrape runs on a single-author shaped search row with video id/title and no DOM `/@…` author link
- **THEN** scrape fails with `missing-author`
- **AND** the search rating widget is not mounted for that row
- **AND** an inject-failure alert with reason `missing-author` is mounted for that row

### Requirement: Author average uses linked videos only
An AuthorReview’s `averageRating` MUST be the mean of non-skipped numeric ratings of VideoReviews that list that author’s alias in `authorAliases`, and MUST update when any such VideoReview’s rating is saved, changed, or removed. Average refresh MUST run after the protective AuthorReview upsert for that save.

#### Scenario: Shared video updates both averages
- **WHEN** authors A and B both are listed on VideoReview V and the user saves rating 4.4 on V
- **THEN** AuthorReview A’s and B’s stored `averageRating` both reflect V’s 4.4 among their linked non-skipped VideoReviews

#### Scenario: Delete removes video from averages
- **WHEN** the user deletes the rating for VideoReview V that listed authors A and B and both still have other linked videos
- **THEN** V no longer contributes to A’s or B’s `averageRating`

#### Scenario: Delete last video removes author
- **WHEN** the user deletes VideoReview V and author A has no remaining linked VideoReviews afterward
- **THEN** AuthorReview A is deleted immediately

#### Scenario: Average refresh creates missing author then scores
- **WHEN** the user rates a video listing author A and A has no AuthorReview yet
- **THEN** AuthorReview A is created from the scrape payload and receives an `averageRating` that includes this video

#### Scenario: No numeric ratings clears average
- **WHEN** author A still has linked videos but only skipped ones (no remaining non-skipped numeric ratings)
- **THEN** AuthorReview A’s `averageRating` is null (or absent), not zero

#### Scenario: Dropped co-author refreshed on re-save
- **WHEN** VideoReview V listed authors A and B, and the user later saves V listing only A
- **THEN** V no longer lists B in `authorAliases`
- **AND** AuthorReview B’s `averageRating` and `videoCount` no longer include V (or B is deleted if V was B’s last linked video)

### Requirement: Display all co-author averages on rating UI
When a home, search, watch-main, or watch-sidebar rating widget is given one or more author reviews, it MUST show each AuthorReview’s `averageRating` beside the video rating UI for that surface. Channel-page video widgets, including channel-search widgets, and history widgets MUST show video rating UI and MUST NOT render author-average rows. Watch-playlist and playlist video widgets MUST show video rating UI and MUST NOT render author-average rows. When given no authors, a rating widget MUST show video rating UI and MUST NOT render author-average rows.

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

#### Scenario: History video widget omits author averages
- **WHEN** a history widget is shown for a video
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered

#### Scenario: Playlist video widget omits author averages
- **WHEN** a watch-playlist or playlist widget is shown for a video
- **THEN** video rating UI is shown
- **AND** no author-average rating row is rendered

### Requirement: Overview shows author averageRating
The overview author list MUST show each AuthorReview’s stored `averageRating` when present.

#### Scenario: Overview lists averages
- **WHEN** the user opens overview after rating videos for authors A and B
- **THEN** each of A and B appears with their `averageRating`

### Requirement: Author videoCount stays in sync
An AuthorReview’s `videoCount` MUST equal the number of linked VideoReviews (including skipped) for that author alias, MUST update on rate/skip/delete of those videos, and MUST be available on overview without querying each author’s videos.

#### Scenario: Rate increments videoCount
- **WHEN** the user rates a new video listing authors A and B
- **THEN** both AuthorReviews’ `videoCount` values include that video

#### Scenario: Delete decrements or removes author
- **WHEN** the user deletes a VideoReview that listed author A and A still has other linked videos
- **THEN** AuthorReview A’s `videoCount` no longer includes the deleted video

#### Scenario: Dropped co-author videoCount refreshed on re-save
- **WHEN** VideoReview V listed authors A and B, and the user later saves V listing only A, and B still has other linked videos
- **THEN** AuthorReview B’s `videoCount` no longer includes V

#### Scenario: Overview shows videoCount without per-author video fetch
- **WHEN** the user opens overview listing authors who have linked videos
- **THEN** each author row can display `videoCount` from the AuthorReview record alone

### Requirement: Delete author is collab-safe
When the user deletes an AuthorReview, the system MUST load that author’s linked VideoReviews and MUST fully delete only those that list that author alone in `authorAliases`. For shared/multi-author VideoReviews, the system MUST leave those videos unchanged (same `authorAliases`, rating, and co-author denorms) and MUST then delete the AuthorReview. The system MUST NOT delete a shared VideoReview solely because one of its co-authors was removed.

#### Scenario: Sole-author videos removed with author
- **WHEN** the user deletes AuthorReview A and video V lists only A
- **THEN** VideoReview V is deleted and AuthorReview A is deleted

#### Scenario: Shared collab video left unchanged
- **WHEN** the user deletes AuthorReview A and video V lists authors A and B
- **THEN** VideoReview V remains unchanged (still lists A and B in `authorAliases`)
- **AND** AuthorReview B’s `averageRating` and `videoCount` are unchanged
- **AND** AuthorReview A is deleted

### Requirement: Video review changes notify open YouTube inject surfaces
When a VideoReview is saved, updated, or deleted, the system MUST notify open YouTube inject surfaces with that video’s id and the resulting VideoReview (or null if deleted), so inject widgets showing that video can refresh without a full reload. Overview / author-overview pages are NOT required to receive or handle these notifications; they MAY load data on open and refresh only after their own local actions.

#### Scenario: Rate updates another open YouTube inject
- **WHEN** the user saves a rating for VideoReview V and another open YouTube tab’s inject is showing V
- **THEN** that inject is notified for V and can show the updated rating

#### Scenario: Delete-video clears another open YouTube inject
- **WHEN** the user deletes VideoReview V and another open YouTube tab’s inject is showing V
- **THEN** that inject is notified that V was removed

#### Scenario: Delete-author notifies sole-owned deleted videos on YouTube injects
- **WHEN** the user deletes AuthorReview A and that deletes sole-owned VideoReview V
- **THEN** open YouTube inject surfaces are notified that V was removed

### Requirement: Author directory is keyed by YouTube alias
Each AuthorReview MUST use `alias` as its primary key. The stored value MUST be the real YouTube handle without a leading `@`. The system MUST NOT store YouTube channel ids (`UC…`) as AuthorReview keys or as VideoReview author links.

#### Scenario: Alias primary key without at-sign
- **WHEN** scrape yields handle path `/@animalplanet` and the user saves a rating for that author
- **THEN** AuthorReview is stored with `alias` equal to `animalplanet` (no leading `@`)

#### Scenario: Overview opens author by alias
- **WHEN** the user opens an author overview for a stored author
- **THEN** navigation identifies that author by `alias` (not by a channel id query param)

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

### Requirement: Watch-playlist injects without authors
Watch-playlist scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly watch-playlist rating widget MUST mount. Watch-playlist remains display-only; author-less saves stay forbidden.

#### Scenario: Watch-playlist scrape ignores author chrome
- **WHEN** watch-playlist scrape runs on a panel row that has video id/title and a channel display name without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Watch-playlist mounts readonly video widget with empty authors
- **WHEN** the watch-playlist handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that row
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that row

### Requirement: Playlist injects without authors
Playlist scrape MUST return video id and title with an empty authors list and MUST NOT extract author identity. When that scrape succeeds, the readonly playlist rating widget MUST mount. Playlist remains display-only; author-less saves stay forbidden.

#### Scenario: Playlist scrape ignores author chrome
- **WHEN** playlist scrape runs on a video lockup that has video id/title and views/age metadata without a `/@…` author link
- **THEN** the scrape result includes that video id, a non-empty title, and an empty authors list

#### Scenario: Playlist mounts readonly video widget with empty authors
- **WHEN** the playlist handler runs after a successful scrape with an empty authors list
- **THEN** the readonly rating widget mounts for that lockup
- **AND** author-average rating rows are not shown for that mount
- **AND** no inject-failure alert is mounted for missing authors on that lockup

### Requirement: Playlist and watch-playlist video widgets do not load author reviews
Watch-playlist and playlist rating widgets MUST NOT load AuthorReview records. Home, search, and watch-main video widgets keep their existing author-review loading and display.

#### Scenario: Watch-playlist inject does not look up author reviews
- **WHEN** a watch-playlist scrape yields a video id and title with an empty authors list
- **THEN** the readonly watch-playlist video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview

#### Scenario: Playlist inject does not look up author reviews
- **WHEN** a playlist scrape yields a video id and title with an empty authors list
- **THEN** the readonly playlist video widget mounts and shows video-rating UI
- **AND** that widget does not display author-average rows
- **AND** that widget does not load an AuthorReview
