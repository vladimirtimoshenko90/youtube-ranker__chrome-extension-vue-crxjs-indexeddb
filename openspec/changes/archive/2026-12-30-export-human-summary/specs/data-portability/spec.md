# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Export includes a human-readable summary
The export envelope MUST include a top-level informational `_summary` with `authorCount` and `videoCount` derived from the exported store arrays. The summary exists only for human inspection.

#### Scenario: Export summary counts stored records
- **WHEN** the user exports a database with 3 author records and 8 video records
- **THEN** the envelope's `_summary` contains `authorCount` 3 and `videoCount` 8
- **AND** `exportedAt` remains a top-level envelope field

#### Scenario: Empty export has zero summary counts
- **WHEN** the user exports while the database holds no records
- **THEN** `_summary` contains `authorCount` 0 and `videoCount` 0
