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
The overview author list MUST show each revealed author with a stub avatar, the author name, the author `alias` as an `@handle`, and `videoCount`. When `averageRating` is present, the list MUST show that average. When `averageRating` is null, the list MUST NOT show stars for that author. Revealed authors MUST appear newest `lastUpdated` first. The stub avatar MUST occupy a fixed slot sized for a later channel image and MUST show the channel initial while no image is stored.

#### Scenario: Overview row shows stub, name, handle, count, and average
- **WHEN** the user opens overview listing author A with a numeric `averageRating`
- **THEN** A appears in the author list with a stub avatar, A’s name, A’s `@handle` alias, A’s `videoCount`, and A’s average

#### Scenario: Skip-only author shows stub without stars
- **WHEN** the user opens overview listing author A with `videoCount` greater than 0 and `averageRating` null
- **THEN** A appears in the author list with a stub avatar and `videoCount`
- **AND** A’s list row does not show stars

#### Scenario: Authors ordered by lastUpdated
- **WHEN** the user opens overview listing authors A and B and A’s `lastUpdated` is newer than B’s
- **THEN** A appears before B in the author list

### Requirement: Overview filters authors by name or handle
The overview MUST provide a text filter for the author list. A non-empty filter MUST match only authors whose `name` or `alias` contains the filter text as a case-insensitive substring, and the list MUST narrow live as the user types. While a filter is active, the header author count MUST reflect the matched subset. When no authors match, the list pane MUST show a no-match state distinct from the overview empty state. Overview MUST open with no filter applied.

#### Scenario: Overview opens unfiltered
- **WHEN** the user opens overview with stored authors
- **THEN** the list shows all stored authors with no filter text applied

#### Scenario: Typing narrows the list live
- **WHEN** the user types "kurz" into the author filter and authors named "Kurzgesagt" and "Veritasium" are stored
- **THEN** only the Kurzgesagt row is shown
- **AND** the header count reflects the matched subset

#### Scenario: Handle-only query matches by alias
- **WHEN** the user types filter text that appears only in a stored author's `alias` and not in any author's display name
- **THEN** that author's row is shown

#### Scenario: Matching is case-insensitive
- **WHEN** the user types "VERITASium" and an author is displayed as "Veritasium"
- **THEN** that author's row is shown

#### Scenario: No matches shows the no-match state
- **WHEN** the filter text matches no stored author
- **THEN** the list pane shows a no-match state that includes the filter text
- **AND** the page-level empty state is not shown
- **AND** a clear-filter affordance is available

#### Scenario: Clearing the filter restores the full list
- **WHEN** the user clears the filter text after a filter was applied
- **THEN** the list returns to the unfiltered author set, initially showing its first 20 authors
- **AND** the header count shows the total author count

### Requirement: Filtering keeps a matching selection and reselects on miss
While a filter is active, overview MUST keep the selected author and their video pane unchanged when the selected author still matches the filter. When the selected author no longer matches — including after the selected author is deleted while a filter is active — overview MUST select the first matching author. When no author matches, no author is selected and no video pane is shown.

#### Scenario: Still-matching selection keeps the video pane
- **WHEN** the user selects author A and then types a filter that still matches A
- **THEN** A stays selected and the video pane still shows A's videos

#### Scenario: Filtered-out selection moves to the first match
- **WHEN** the user selects author A and then types a filter that does not match A but matches authors B and C
- **THEN** the first matching author in newest-`lastUpdated` order is selected
- **AND** the video pane shows that author's videos

#### Scenario: Deleting the selected author while filtered selects the first match
- **WHEN** a filter is active and the user deletes the selected author while other authors still match the filter
- **THEN** the first remaining matching author is selected

#### Scenario: No matches clears selection
- **WHEN** the user types a filter that matches no stored author
- **THEN** no author is selected
- **AND** the video pane shows no author detail

### Requirement: Overview reveals authors incrementally
The overview author list MUST initially show at most the first 20 authors of the current (filtered) newest-`lastUpdated` order. A load-more control MUST append the next 20 matching authors each time it is activated, and MUST show how many authors are revealed of how many match. The control MUST NOT be shown when every matching author is already revealed. A filter change MUST reset the revealed list to the first 20 of the new match set.

#### Scenario: Opens with the first 20 only
- **WHEN** the user opens overview with 45 stored authors
- **THEN** only the newest 20 authors are listed

#### Scenario: Load more appends the next 20
- **WHEN** the list shows the newest 20 of 45 authors and the user activates load more
- **THEN** the list shows 40 authors, newest first
- **AND** the control indicates 40 of 45 authors are shown

#### Scenario: Load more hidden when all are shown
- **WHEN** every matching author is already revealed
- **THEN** the load-more control is not shown

#### Scenario: Fewer than 20 authors all shown at once
- **WHEN** the user opens overview with 7 stored authors
- **THEN** all 7 authors are listed
- **AND** no load-more control is shown

#### Scenario: Filter change resets the revealed list
- **WHEN** 40 of 45 authors are revealed and the user types a filter that matches 30 authors
- **THEN** only the first 20 of those matches are listed

### Requirement: Overview selects an author and shows that author's videos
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
The overview author detail header MUST show the stub avatar, name, the author `alias` as an `@handle`, `videoCount`, and average when present. The name MUST open that author’s YouTube channel. The header MUST provide a delete-author control. After a confirmed delete, overview MUST select a remaining author when any remain, otherwise MUST show the empty state.

#### Scenario: Detail header shows the author handle
- **WHEN** the selected author’s detail header is shown
- **THEN** the header displays the selected author’s `alias` as an `@handle`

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
- **THEN** the page shows A’s stub avatar, name, `@handle` alias, `videoCount`, average when present, and A’s VideoReviews newest `lastUpdated` first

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

### Requirement: Overview toolbar provides export and import
The overview page MUST provide export and import controls in its toolbar. Export MUST trigger a backup download without confirmation. Import MUST open a file picker, then ask for confirmation before merging; declining MUST import nothing. After an import the toolbar MUST show the result summary (videos added, updated, skipped, and orphaned); on validation failure it MUST show the error and import nothing. Author list ordering rules are unchanged.

#### Scenario: Export from the toolbar downloads a backup
- **WHEN** the user activates the export control
- **THEN** a backup file following the `youtube-ranker__yyyy-MM-dd.json` naming convention is downloaded without a confirmation prompt

#### Scenario: Import asks before merging
- **WHEN** the user picks a valid backup file with the import control
- **THEN** a confirmation is shown before any record is written
- **AND** declining it imports nothing

#### Scenario: Import result is shown in the toolbar
- **WHEN** an import triggered from the toolbar finishes
- **THEN** the toolbar shows the summary counts for added, updated, skipped, and orphaned videos

#### Scenario: Invalid file shows an error
- **WHEN** the user picks a file that fails validation with the import control
- **THEN** the toolbar shows an error message and no records are written
