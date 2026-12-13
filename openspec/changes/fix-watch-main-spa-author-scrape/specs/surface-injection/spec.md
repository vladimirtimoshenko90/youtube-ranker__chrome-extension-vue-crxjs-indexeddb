# Spec Delta

## ADDED Requirements

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from home (watch-shaped script `ytInitialData` absent or unusable; owner chrome exposes handle/`@` without a `/channel/UC…` href), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author with a valid channel id (`UC…`) whenever that id is available elsewhere on the watch page for the current video.

#### Scenario: Handle-only owner with channel id elsewhere on watch page
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference for the owner is present on the watch page
- **THEN** the result includes that video id, a non-empty title, and at least one author whose id matches that channel id (`UC…`)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
