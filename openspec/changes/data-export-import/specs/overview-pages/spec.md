# Spec Delta

## ADDED Requirements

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
