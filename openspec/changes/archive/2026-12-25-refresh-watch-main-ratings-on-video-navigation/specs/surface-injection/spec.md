# Spec Delta

## MODIFIED Requirements

### Requirement: Alert upgrades to ratings when scrape later succeeds
While only an inject-failure alert is present under an inject-into element, surface handlers MUST keep attempting scrape on later invocations. When scrape later succeeds for that target, the handler MUST remove the inject-failure alert and mount rating UI (`.rating-root`) under the same inject-into element. A mounted ratings `.rating-root` MUST suppress further inject attempts for non-watch-main targets.

#### Scenario: Later successful scrape replaces alert with ratings
- **WHEN** an inject-into element currently has only an inject-failure alert and a later handler invocation scrapes successfully for that target
- **THEN** the inject-failure alert is no longer present under that inject-into element
- **AND** a `.rating-root` is present under that inject-into element

#### Scenario: Ratings root still skips re-inject
- **WHEN** a non-watch-main surface handler runs again while its inject-into element already contains a ratings `.rating-root`
- **THEN** the handler does not mount a second `.rating-root` or an inject-failure alert for that target

## ADDED Requirements

### Requirement: Watch-main remounts its ratings widget when the video ID changes
Watch-main MUST scrape on every existing interval invocation, including while a `.rating-root` is mounted. On a successful scrape, it MUST mount ratings if no widget exists. If a widget is already mounted and the scrape returns a different `videoId`, the handler MUST unmount the existing widget and mount a new one with the current scrape data. A scrape with the same `videoId` MUST leave the mounted widget in place, even when its title or author metadata differs.

#### Scenario: Changed video ID remounts the widget
- **WHEN** a later watch-main invocation successfully scrapes a different `videoId` while a `.rating-root` is mounted under the player inject target
- **THEN** the previous `.rating-root` is removed and a new `.rating-root` is mounted for the new video
- **AND** exactly one `.rating-root` is present under the player inject target

#### Scenario: Same video ID keeps the mounted widget
- **WHEN** a later watch-main invocation successfully scrapes the same `videoId` as the mounted widget, even with different title or author metadata
- **THEN** the already mounted `.rating-root` remains in place
- **AND** exactly one `.rating-root` remains under the player inject target

### Requirement: Watch-main replaces mounted ratings when scrape fails
If a watch-main scrape fails while ratings are mounted, the handler MUST remove the ratings widget and mount the existing inject-failure alert for that target. The alert MUST remain eligible for retry and replacement by ratings on a later successful scrape.

#### Scenario: Failed navigation scrape replaces prior ratings
- **WHEN** YouTube client-side navigation occurs and a later watch-main scrape fails while the previous video's `.rating-root` is mounted
- **THEN** the previous `.rating-root` is removed and an inject-failure alert is present under the player inject target
- **AND** the previous video's review and author rating rows are no longer displayed
