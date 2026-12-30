# Spec Delta

## ADDED Requirements

### Requirement: Watch-main supports live-page URLs
On pathname `/live/<video-id>`, watch-main MUST read the video ID from the pathname and MUST scrape and inject its editable rating widget using the existing watch-main DOM behavior. Query strings MUST be ignored, and existing `/watch?v=<video-id>` behavior MUST remain unchanged.

#### Scenario: Live-page scrape reads the pathname video ID
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/live/<video-id>` without a `v` query parameter
- **THEN** the result includes the pathname video ID, a non-empty title, and at least one author from the existing owner DOM scrape

#### Scenario: Live-page query strings do not affect scraping
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/live/<video-id>?t=7s`
- **THEN** the result includes the same pathname video ID and ignores the timestamp parameter

#### Scenario: Live-page injection mounts the editable widget
- **WHEN** the watch-main handler runs against the watch-main happy-path fixture at `/live/<video-id>`
- **THEN** a `.rating-root` is present under the watch-main inject target
- **AND** no inject-failure alert is present under that target

#### Scenario: Existing watch URLs keep their video ID source
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture at `/watch?v=<video-id>`
- **THEN** the result continues to include the video ID from the `v` query parameter
