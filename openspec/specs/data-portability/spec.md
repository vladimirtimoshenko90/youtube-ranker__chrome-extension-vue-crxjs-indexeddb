# data-portability Specification

## Purpose

Lets users back up their locally stored review database to a versioned raw file and merge such a file back in, so data survives wipes and can move between machines or profiles.

## Requirements

### Requirement: Export produces a raw versioned backup file
The system MUST export every record in every review store verbatim in one JSON file. Its envelope MUST contain `dbVersion` (the sole compatibility version for stored records and import-relevant backup data) and `exportedAt`. Changes to stored records or import-relevant backup data MUST increment the database version; changes to informational fields ignored during import do not. The filename MUST follow `youtube-ranker__yyyy-MM-dd.json` using the export date.

#### Scenario: Export includes all stored records verbatim
- **WHEN** the user exports while the database holds author and video review records
- **THEN** the downloaded file contains every stored record of both stores with all fields exactly as stored

#### Scenario: Export from an empty database
- **WHEN** the user exports while the database holds no records
- **THEN** the downloaded file has the envelope with empty store collections

#### Scenario: Backup filename follows the convention
- **WHEN** the user exports on 2026-12-29
- **THEN** the downloaded file is named `youtube-ranker__2026-12-29.json`

#### Scenario: Envelope carries the schema version
- **WHEN** the user exports while the running database schema version is 1
- **THEN** the file's envelope has `dbVersion` 1

### Requirement: Export includes a human-readable summary
The export envelope MUST include a top-level informational `_summary` with `authorCount` and `videoCount` derived from the exported store arrays. The summary exists only for human inspection.

#### Scenario: Export summary counts stored records
- **WHEN** the user exports a database with 3 author records and 8 video records
- **THEN** the envelope's `_summary` contains `authorCount` 3 and `videoCount` 8
- **AND** `exportedAt` remains a top-level envelope field

#### Scenario: Empty export has zero summary counts
- **WHEN** the user exports while the database holds no records
- **THEN** `_summary` contains `authorCount` 0 and `videoCount` 0

### Requirement: Import merges video reviews by newest lastUpdated
For each VideoReview in the file, the system MUST look up the local record by video id: when missing, insert the file record verbatim; when the file record's `lastUpdated` is newer, overwrite the local record with the file record verbatim; otherwise skip and leave the local record unchanged. Verbatim storage MUST preserve the file record's `lastUpdated` rather than re-stamping it with the current time.

#### Scenario: New video inserted verbatim
- **WHEN** the file contains a video id absent from the local database
- **THEN** that video is stored with all fields exactly as in the file, including its `lastUpdated`

#### Scenario: Newer file record overwrites local
- **WHEN** the file contains a video whose `lastUpdated` is newer than the local record for the same id
- **THEN** the local record is replaced by the file record with the file's `lastUpdated` preserved

#### Scenario: Older or equal file record is skipped
- **WHEN** the file contains a video whose `lastUpdated` is older than or equal to the local record for the same id
- **THEN** the local record is unchanged and that video is counted as skipped

### Requirement: Import creates missing authors only
When an imported video references an alias with no local author record and the file carries author data for that alias, the system MUST create the AuthorReview with the file's `name`. The system MUST NOT update the name of an author that already exists, and MUST NOT take `averageRating`, `videoCount`, or `lastUpdated` from the file's author records under any circumstances.

#### Scenario: Missing author is created from the file's name
- **WHEN** an imported video lists alias A, A has no local author record, and the file's author data names A "File Name"
- **THEN** author A is created with name "File Name" and stats derived from its merged videos

#### Scenario: Existing author name is not overwritten
- **WHEN** an imported video lists alias A, A exists locally with name "Local Name", and the file's author data for A says "File Name"
- **THEN** author A keeps the name "Local Name"

#### Scenario: File author stats are never imported
- **WHEN** the file's author record for an imported alias carries `averageRating` and `videoCount`
- **THEN** the stored author's `averageRating` and `videoCount` are derived from the merged local video set, not from the file's values

### Requirement: Import recomputes author stats from the merged local set
After importing videos, the system MUST recompute each affected author's `videoCount`, `averageRating`, and `lastUpdated` from that author's linked VideoReviews in the local database, so stats reflect the union of local and imported videos. Import MUST NOT delete any local VideoReview. An AuthorReview whose linked VideoReview set becomes empty because an overwritten video no longer lists that alias MUST be removed, mirroring existing author cleanup behavior.

#### Scenario: Author stats reflect local plus imported videos
- **WHEN** the local database has 10 videos for author A and the import adds 2 new videos for A
- **THEN** author A's `videoCount` becomes 12 and its `averageRating` is the mean over all 12

#### Scenario: Import never deletes local videos
- **WHEN** the import completes
- **THEN** every local VideoReview that existed before the import either still exists or was overwritten by a newer file record
- **AND** no author that still has linked videos is removed

#### Scenario: Author emptied by an overwrite is removed
- **WHEN** the local video V lists only alias X and the file's newer record for V lists only alias Y
- **THEN** V is stored listing only Y and author X, now without linked videos, is removed

### Requirement: Import skips and reports orphan videos
A file video whose `authorAliases` all fail to resolve — no author record locally, none created during this import, and no author data in the file for that alias — MUST be skipped without being stored, and the import result MUST report it. Importing the remaining videos MUST still proceed.

#### Scenario: Orphan video is skipped and reported
- **WHEN** the file contains a video listing alias X and X has no author record locally, no author data in the file, and is not otherwise created by the import
- **THEN** that video is not stored and the import result reports it as skipped due to an unknown author

#### Scenario: Non-orphan videos still import
- **WHEN** the file contains one orphan video and several resolvable videos
- **THEN** the resolvable videos are imported and only the orphan is skipped

### Requirement: Import validates the file before writing
Before merging anything, the system MUST validate the file's envelope. A file with a missing or invalid `dbVersion`, or a `dbVersion` newer than the running extension's database version, MUST be refused. A refused file MUST cause no writes, and the user MUST be shown a clear error. A file with an older `dbVersion` MUST be accepted. Import MUST ignore `_summary` completely and MUST NOT require it or use its counts to validate, write, or report imported data.

#### Scenario: Future schema version is refused
- **WHEN** the user imports a file with `dbVersion` 2 while the running schema version is 1
- **THEN** no records are written and an error explains the file is from a newer version

#### Scenario: Missing or invalid database version is refused
- **WHEN** the user imports a file whose `dbVersion` is missing or invalid
- **THEN** no records are written and an error is shown

#### Scenario: Same or older schema version is accepted
- **WHEN** the user imports a file with `dbVersion` 1 into a database at schema version 1
- **THEN** the import proceeds

#### Scenario: Import ignores the human-readable summary
- **WHEN** the user imports a valid backup with missing or inaccurate `_summary` counts
- **THEN** import behavior is determined by `stores` and is unaffected by `_summary`

### Requirement: Import asks for confirmation and reports a summary
The system MUST ask the user to confirm before merging an import file, with wording that states existing reviews are not deleted. After the import finishes, the system MUST report counts of videos added, updated, and skipped, plus any orphaned videos.

#### Scenario: Confirmation precedes the merge
- **WHEN** the user picks a valid import file
- **THEN** the system asks for confirmation before any record is written
- **AND** declining the confirmation performs no writes

#### Scenario: Summary counts after import
- **WHEN** an import finishes with 12 videos added, 3 updated, 40 skipped as already present, and 1 orphaned
- **THEN** the user sees a summary reporting those four counts

### Requirement: Import is idempotent
Importing the same file a second time into an unchanged database MUST leave the database unchanged, including author records and their `lastUpdated` values, and MUST report every video as skipped.

#### Scenario: Re-import changes nothing
- **WHEN** the user imports a file and then imports the same file again
- **THEN** the second import reports all videos as skipped and no stored record differs from before it
