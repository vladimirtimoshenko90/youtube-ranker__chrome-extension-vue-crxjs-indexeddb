# video-ratings Specification

## Purpose

Defines how users assign, persist, and view per-video star ratings locally, including fractional precision within the star scale.

## Requirements

### Requirement: Fractional video rating persistence
When a user sets a non-skipped video rating, the system MUST persist that rating on the video’s own stored VideoReview record at 0.1 granularity within the 1–5 star range so values such as 4.4, 4.6, and 4.9 are stored and later retrieved unchanged (aside from normal number equality).

#### Scenario: Save a tenth-precision rating
- **WHEN** the user rates a video 4.4 on the editable watch-main rating UI and saves
- **THEN** the stored VideoReview for that video has rating 4.4

#### Scenario: Reload shows the same fractional rating
- **WHEN** a VideoReview was previously saved with rating 4.9
- **THEN** readonly rating displays for that video reflect 4.9 (partial star fill consistent with that value)

### Requirement: Whole-star ratings remain valid
Existing integer ratings MUST remain valid; saving a whole-star value such as 4 MUST continue to persist as 4 on the video’s own stored VideoReview record.

#### Scenario: Save a whole-star rating
- **WHEN** the user rates a video exactly 4 and saves
- **THEN** the stored VideoReview for that video has rating 4

### Requirement: Skipped ratings unchanged
Marking a video as not relevant MUST still persist on the video’s own stored VideoReview record with no numeric rating, without requiring a fractional or whole-star value.

#### Scenario: Skip instead of rating
- **WHEN** the user marks a video as not relevant for them and saves
- **THEN** the stored VideoReview is skipped and has no numeric rating
