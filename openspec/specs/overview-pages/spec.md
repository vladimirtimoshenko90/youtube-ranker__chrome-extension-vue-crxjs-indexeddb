# overview-pages Specification

## Purpose

Defines the full-tab overview and author-overview pages: a two-pane author catalog, a shared author video surface, and stub avatars reserved for later channel images.

## Requirements

### Requirement: Overview uses a full-tab two-pane layout
The overview page MUST use the full browser tab as a two-pane catalog: an author list pane and an author video pane. The page MUST NOT constrain the catalog to a narrow centered column. On a narrow viewport the two panes MUST stack with the author list above the video pane.

#### Scenario: Wide overview fills the tab
- **WHEN** the user opens overview in a wide browser tab and at least one author exists
- **THEN** the author list and the selected author’s videos are both visible
- **AND** the catalog spans the tab width aside from modest page padding

#### Scenario: Narrow overview stacks the panes
- **WHEN** the user opens overview in a narrow viewport and at least one author exists
- **THEN** the author list appears above the selected author’s videos

### Requirement: Overview lists authors with stub avatars
The overview author list MUST show each listed AuthorReview with a stub avatar, the author name, and `videoCount`. When `averageRating` is present, the list MUST show that average. When `averageRating` is null, the list MUST NOT show stars for that author. Authors MUST appear newest `lastUpdated` first. The stub avatar MUST occupy a fixed slot sized for a later channel image and MUST show the channel initial while no image is stored.

#### Scenario: Overview row shows stub, name, count, and average
- **WHEN** the user opens overview listing author A with a numeric `averageRating`
- **THEN** A appears in the author list with a stub avatar, A’s name, A’s `videoCount`, and A’s average

#### Scenario: Skip-only author shows stub without stars
- **WHEN** the user opens overview listing author A with `videoCount` greater than 0 and `averageRating` null
- **THEN** A appears in the author list with a stub avatar and `videoCount`
- **AND** A’s list row does not show stars

#### Scenario: Authors ordered by lastUpdated
- **WHEN** the user opens overview listing authors A and B and A’s `lastUpdated` is newer than B’s
- **THEN** A appears before B in the author list

### Requirement: Overview selects an author and shows that author’s videos
When overview has one or more authors, it MUST select one author and MUST show that author’s VideoReviews in the video pane. Opening overview with authors MUST select the first author in newest-`lastUpdated` order. Choosing another author MUST replace the video pane with that author’s videos.

#### Scenario: Overview opens on the newest author
- **WHEN** the user opens overview listing authors A then B in newest-`lastUpdated` order
- **THEN** A is selected
- **AND** the video pane shows A’s VideoReviews

#### Scenario: Choosing another author replaces the video pane
- **WHEN** overview is showing author A’s videos and the user selects author B
- **THEN** the video pane shows B’s VideoReviews
- **AND** A’s videos are no longer shown in that pane

### Requirement: Overview video pane shows review fields and delete
The overview video pane MUST list the selected author’s VideoReviews newest `lastUpdated` first. Each video row MUST show the title, rating or skip state, comment when present, last-updated time, and a delete-review control.

#### Scenario: Selected author videos are newest first
- **WHEN** the selected author has two VideoReviews with different `lastUpdated` values
- **THEN** the newer VideoReview appears before the older one in the video pane

#### Scenario: Video row shows rating fields
- **WHEN** the selected author’s pane lists a rated VideoReview with a comment
- **THEN** that row shows the title, rating, comment, last-updated time, and a delete-review control

#### Scenario: Delete a video review
- **WHEN** the user confirms delete for a VideoReview in the selected author’s pane and that author still has other linked videos
- **THEN** that VideoReview is removed from the pane
- **AND** the author’s `videoCount` and average update from storage

### Requirement: Overview detail header supports channel link and delete author
The overview author detail header MUST show the stub avatar, name, `videoCount`, and average when present. The name MUST open that author’s YouTube channel. The header MUST provide a delete-author control. After a confirmed delete, overview MUST select a remaining author when any remain, otherwise MUST show the empty state.

#### Scenario: Author name opens the YouTube channel
- **WHEN** the user activates author A’s name on overview
- **THEN** A’s YouTube channel page is opened

#### Scenario: Delete author from the detail header
- **WHEN** the user confirms delete for the selected author A and other authors remain
- **THEN** A is removed from the author list
- **AND** overview selects a remaining author and shows that author’s videos

#### Scenario: Delete last remaining author
- **WHEN** the user confirms delete for the only listed author
- **THEN** overview shows the empty state

### Requirement: Author-overview uses the same author detail surface
The author-overview page MUST show one author with the same stub avatar, header fields, and video rows as the overview video pane. Author-overview MUST identify the author by `alias`. When that author is missing, author-overview MUST show a not-found state.

#### Scenario: Author-overview matches overview detail
- **WHEN** the user opens author-overview for stored alias A
- **THEN** the page shows A’s stub avatar, name, `videoCount`, average when present, and A’s VideoReviews newest `lastUpdated` first

#### Scenario: Missing author shows not-found
- **WHEN** the user opens author-overview for an alias with no stored AuthorReview
- **THEN** the page shows a not-found state for that alias

### Requirement: Overview keeps loading and empty states
While overview is loading authors, it MUST show a loading state. When no authors exist, it MUST show an empty state and MUST NOT show the two-pane catalog.

#### Scenario: Overview loading
- **WHEN** overview has started loading authors and the list is not yet available
- **THEN** a loading state is shown

#### Scenario: Overview empty
- **WHEN** overview finishes loading and no authors exist
- **THEN** an empty state is shown
- **AND** the author list and video pane are not shown
