# multi-author-ratings Specification

## Purpose

Defines how video ratings attach to one or more YouTube authors, how the author directory is maintained, and how each author’s average rating is computed and shown on inject and overview surfaces.

## Requirements

### Requirement: Video rating belongs to all listed authors
When the user saves a non-skipped rating for a video with one or more authors, the system MUST store that rating once on a VideoReview and associate every provided author id with that VideoReview.

#### Scenario: Single-author video rating
- **WHEN** the user rates a video that has exactly one author id and saves
- **THEN** that VideoReview is stored with rating and that one author id

#### Scenario: Multi-author video rating
- **WHEN** the user rates a video that has multiple author ids and saves
- **THEN** that VideoReview is stored with rating and all of those author ids

### Requirement: Protective author upsert on video save
When a video rating or skip is saved with a list of authors, for each author the system MUST create the AuthorReview if it does not exist, and MUST update that AuthorReview’s stored `name` and `alias` from the provided scrape data when the author already exists.

#### Scenario: First rating creates missing authors
- **WHEN** the user rates a video listing authors A and B and neither AuthorReview exists in storage
- **THEN** AuthorReview records for A and B are created with the provided name and alias (alias may be empty when not scraped)

#### Scenario: Later rating refreshes mutable author fields
- **WHEN** AuthorReview A already exists with an old name/alias and the user saves a rating on a video that lists A with a new scraped name and alias
- **THEN** AuthorReview A’s stored name and alias are updated to the scraped values

### Requirement: Overview lists authors independently
The system MUST be able to list all AuthorReviews that have at least one linked rated or skipped VideoReview without requiring VideoReviews to be nested under a single AuthorReview.

#### Scenario: Overview shows co-authors after one collab rating
- **WHEN** the user has rated only one multi-author video listing authors A and B
- **THEN** the overview author list includes both A and B

### Requirement: Timestamps on videos and authors
The system MUST persist a `lastUpdated` timestamp on each VideoReview when its rating/skip state is saved, and on each linked AuthorReview when that save upserts the author. An author’s video list MUST be orderable by VideoReview `lastUpdated`.

#### Scenario: Video lastUpdated set on save
- **WHEN** the user saves a rating or skip for a video
- **THEN** that VideoReview has a `lastUpdated` timestamp for that save

#### Scenario: Author lastUpdated refreshed on linked save
- **WHEN** the user saves a rating for a video listing author A
- **THEN** AuthorReview A has a `lastUpdated` timestamp reflecting that save

#### Scenario: Author videos sorted by lastUpdated
- **WHEN** the user views an author’s video list that includes two VideoReviews with different `lastUpdated` values
- **THEN** the VideoReviews are shown ordered by `lastUpdated` (most recently updated first)

### Requirement: Watch-main injects for multi-author videos
On the watch main surface, when the page exposes multiple co-authors for the current video, the system MUST still show the editable video rating widget and use those co-author ids when saving. Co-author channel ids MAY be read from script `ytInitialData` when the visible owner chrome does not expose per-author `/channel/UC…` hrefs.

#### Scenario: Collab watch scrape yields all co-author ids
- **WHEN** watch-main scrape runs on a watch page whose owner UI exposes multiple co-authors (including when the classic single-author channel-name control is hidden or absent)
- **THEN** the scrape result includes each of those co-author channel ids

#### Scenario: Collab watch page shows editable widget
- **WHEN** the user opens a watch URL whose owner UI exposes multiple co-authors
- **THEN** the editable watch-main video rating widget is present
- **AND** saving a rating associates the video with each scraped co-author id

### Requirement: Inject expects scrapable authors (current default)
When scraping for rating inject, a detectable author id is the normal success path. If none can be scraped, the widget MUST NOT mount. Author ids MUST come only from explicit DOM (including channel-page meta or `/channel/UC…` path) or, on watch-main and home, from script `ytInitialData` after a DOM miss. Author-less inject MAY be allowed in a later change without inventing ids.

#### Scenario: Readonly card with scrapable author mounts
- **WHEN** a home, search, watch-sidebar, or channel card scrape yields a video id/title and at least one author id
- **THEN** the readonly rating widget may mount for that card

#### Scenario: Channel id from card or page data when DOM lacks channel href
- **WHEN** a readonly card’s visible author chrome has only a handle or plain name, but an explicit DOM source on that card or channel page exposes a channel id (`UC…`) — for example a `/channel/UC…` href, `meta[itemprop=channelId]`, or a `/channel/UC…` path — and not Polymer `.data`
- **THEN** scrape uses that channel id so the widget can mount under the author-required rule

#### Scenario: Watch-main may use ytInitialData for author ids
- **WHEN** watch-main DOM does not expose author channel ids but script `ytInitialData` for the current video does
- **THEN** scrape uses those channel ids so the editable widget can mount under the author-required rule

#### Scenario: Home may use ytInitialData for author ids
- **WHEN** home card DOM has only a `/@…` author link but script `ytInitialData` has a lockup `browseId` for that card’s video id
- **THEN** scrape uses that channel id so the readonly widget can mount under the author-required rule

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus author id
- **THEN** the readonly rating widget may mount for that card

#### Scenario: No scrapable author skips inject for now
- **WHEN** a card or watch scrape yields a video id/title but no author id
- **THEN** the rating widget is not mounted for that item under the current rule

### Requirement: Author average uses linked videos only
An AuthorReview’s `averageRating` MUST be the mean of non-skipped numeric ratings of VideoReviews that list that author’s id, and MUST update when any such VideoReview’s rating is saved, changed, or removed. Average refresh MUST run after the protective AuthorReview upsert for that save.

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
- **THEN** V no longer lists B
- **AND** AuthorReview B’s `averageRating` and `videoCount` no longer include V (or B is deleted if V was B’s last linked video)

### Requirement: Display all co-author averages on rating UI
When a VideoReview lists one or more author ids, the rating widget MUST show each listed AuthorReview’s `averageRating` in addition to the video’s own rating display/controls as applicable for that surface.

#### Scenario: Collab card shows every author average
- **WHEN** a video with authors A and B is shown on an inject or watch surface and both authors have stored averages
- **THEN** the UI displays A’s average and B’s average

#### Scenario: Single-author card shows one average
- **WHEN** a video with exactly one author is shown and that author has a stored average
- **THEN** the UI displays that one author average

### Requirement: Overview shows author averageRating
The overview author list MUST show each AuthorReview’s stored `averageRating` when present.

#### Scenario: Overview lists averages
- **WHEN** the user opens overview after rating videos for authors A and B
- **THEN** each of A and B appears with their `averageRating`

### Requirement: Author videoCount stays in sync
An AuthorReview’s `videoCount` MUST equal the number of linked VideoReviews (including skipped) for that author id, MUST update on rate/skip/delete of those videos, and MUST be available on overview without querying each author’s videos.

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
When the user deletes an AuthorReview, the system MUST load that author’s linked VideoReviews and MUST fully delete only those that list that author alone. For shared/multi-author VideoReviews, the system MUST leave those videos unchanged (same `authorIds`, rating, and co-author denorms) and MUST then delete the AuthorReview. The system MUST NOT delete a shared VideoReview solely because one of its co-authors was removed.

#### Scenario: Sole-author videos removed with author
- **WHEN** the user deletes AuthorReview A and video V lists only A
- **THEN** VideoReview V is deleted and AuthorReview A is deleted

#### Scenario: Shared collab video left unchanged
- **WHEN** the user deletes AuthorReview A and video V lists authors A and B
- **THEN** VideoReview V remains unchanged (still lists A and B)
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
