# Spec Delta

## ADDED Requirements

### Requirement: Watch-main scrape resolves author when channel-name link has no handle
When the watch owner chrome shows a visible channel name whose link carries no `/@…` handle (for example a `/channel/UC…` link), watch-main scrape MUST still resolve the author when the owner chrome exposes another explicit `/@…` link: alias from that link, display name from the channel-name text. Channel ids (`UC…`) MUST NOT be used as author alias. When the owner chrome exposes no such link, scrape MUST fail as today.

#### Scenario: Channel-name link is a channel id URL
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the visible channel-name link is `/channel/UC…`, the channel-name text is a display name, and the owner chrome exposes exactly one other `/@…` link
- **THEN** the result includes that video id, a non-empty title, and one author whose alias is the handle from that `/@…` link and whose name is the channel-name text
- **AND** the alias is not a channel id (`UC…`)

#### Scenario: Widget mounts on channel-id-linked owner
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
- **AND** no inject-failure alert is present under that target
