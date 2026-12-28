# Spec Delta

## MODIFIED Requirements

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from home (watch-shaped script `ytInitialData` absent or unusable), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author alias whenever the watch primary column owner chrome exposes exactly one explicit `/@…` author link.

#### Scenario: Handle-only owner succeeds without channel id
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is `/@…` handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference may or may not appear under the watch primary column
- **THEN** the result includes that video id, a non-empty title, and at least one author whose alias matches the owner handle (channel id links MUST NOT be required or used as author identity)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target

## ADDED Requirements

### Requirement: Watch-main scrape resolves author when channel-name link has no handle
When the watch owner chrome shows a visible channel name whose link carries no `/@…` handle (for example a `/channel/UC…` link), watch-main scrape MUST still resolve the author when the owner chrome exposes exactly one other explicit `/@…` link: alias from that link, display name from the channel-name text. Channel ids (`UC…`) MUST NOT be used as author alias. When the owner chrome exposes no such link, or more than one, scrape MUST fail as today rather than pick one.

#### Scenario: Channel-name link is a channel id URL
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the visible channel-name link is `/channel/UC…`, the channel-name text is a display name, and the owner chrome exposes exactly one other `/@…` link
- **THEN** the result includes that video id, a non-empty title, and one author whose alias is the handle from that `/@…` link and whose name is the channel-name text
- **AND** the alias is not a channel id (`UC…`)

#### Scenario: Widget mounts on channel-id-linked owner
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
- **AND** no inject-failure alert is present under that target

#### Scenario: Multiple owner handles yield no fallback pick
- **WHEN** the owner chrome's channel-name link carries no `/@…` handle and the owner chrome exposes more than one other `/@…` link
- **THEN** watch-main scrape returns the missing-author failure as today instead of picking one of those handles
