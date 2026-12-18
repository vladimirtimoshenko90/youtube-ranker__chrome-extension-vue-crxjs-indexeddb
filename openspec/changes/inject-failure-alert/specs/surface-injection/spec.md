# Spec Delta

**YRC-47** — visible failure mark when rating inject cannot scrape.

## ADDED Requirements

### Requirement: Incomplete scrape mounts inject-failure alert
When a surface handler has identified its inject-into element and scrape cannot produce mountable video data for that surface, the handler MUST mount an always-on inject-failure alert under that inject-into element. The alert MUST NOT be mounted when the inject-into element is not yet present. Successful scrape MUST continue to mount rating UI (`.rating-root`) as today.

#### Scenario: Alert mounts when inject-into exists but scrape fails
- **WHEN** a surface handler runs with its inject-into element present and scrape returns an incomplete result for that card or watch-main target
- **THEN** an inject-failure alert is present under that inject-into element
- **AND** no ratings `.rating-root` is mounted for that target from that failed scrape

#### Scenario: No alert when inject-into is missing
- **WHEN** a surface handler that uses a nested inject-into target runs and that inject-into element is absent
- **THEN** no inject-failure alert is mounted for that card

#### Scenario: Happy-path still mounts ratings
- **WHEN** a surface handler runs on that surface’s happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under that surface’s inject target
- **AND** no inject-failure alert is present under that inject target

### Requirement: Inject-failure alert exposes typed reason on hover
The inject-failure alert MUST show a compact high-contrast visual mark without permanent on-screen reason text. On hover, it MUST show a tooltip whose text comes from a fixed typed reason for the first required field scrape could not satisfy on that surface (`missing-video-id`, `missing-video-title`, or `missing-author`). Watch-sidebar MUST NOT use `missing-author` because that surface’s successful scrape is author-less.

#### Scenario: Tooltip shows missing-author on an author-required surface
- **WHEN** home, search, channel, or watch-main scrape fails because authors are required and none were scraped, and the inject-failure alert is mounted
- **THEN** hovering the alert shows a tooltip whose meaning is missing author

#### Scenario: Tooltip shows missing-video-id when id is absent
- **WHEN** scrape fails because a usable video id is absent and the inject-failure alert is mounted
- **THEN** hovering the alert shows a tooltip whose meaning is missing video id

#### Scenario: Watch-sidebar incomplete scrape does not report missing-author
- **WHEN** watch-sidebar scrape fails for a related lockup with inject-into present
- **THEN** the failure reason is not `missing-author`

### Requirement: Alert upgrades to ratings when scrape later succeeds
While only an inject-failure alert is present under an inject-into element, surface handlers MUST keep attempting scrape on later invocations. When scrape later succeeds for that target, the handler MUST remove the inject-failure alert and mount rating UI (`.rating-root`) under the same inject-into element. A mounted ratings `.rating-root` MUST continue to suppress further inject attempts for that target as today.

#### Scenario: Later successful scrape replaces alert with ratings
- **WHEN** an inject-into element currently has only an inject-failure alert and a later handler invocation scrapes successfully for that target
- **THEN** the inject-failure alert is no longer present under that inject-into element
- **AND** a `.rating-root` is present under that inject-into element

#### Scenario: Ratings root still skips re-inject
- **WHEN** an inject-into element already has a ratings `.rating-root` and the surface handler runs again
- **THEN** the handler does not mount a second `.rating-root` or an inject-failure alert for that target
