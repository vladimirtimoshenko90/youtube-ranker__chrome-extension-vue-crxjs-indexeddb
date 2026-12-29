# Spec Delta

## MODIFIED Requirements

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
