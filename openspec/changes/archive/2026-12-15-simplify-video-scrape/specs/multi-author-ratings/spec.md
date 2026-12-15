# Spec Delta

## MODIFIED Requirements

### Requirement: Inject expects scrapable authors (current default)
When scraping for rating inject, a detectable author id is the normal success path. If none can be scraped, the widget MUST NOT mount. Author ids MUST come only from explicit DOM (including channel-page meta or `/channel/UC…` path) or, on watch-main and home, from script `ytInitialData` after a DOM miss. Author-less inject MAY be allowed in a later change without inventing ids.

#### Scenario: Readonly card with scrapable author mounts
- **WHEN** a home, search, watch-sidebar, or channel card scrape yields a video id/title and at least one author id
- **THEN** the readonly rating widget may mount for that card

#### Scenario: Channel id from card or page data when DOM lacks channel href
- **WHEN** a readonly card’s visible author chrome has only a handle or plain name, but an explicit DOM source on that card or channel page exposes a channel id (`UC…`) — for example a `/channel/UC…` href, `meta[itemprop=channelId]`, or a `/channel/UC…` path — and not Polymer `.data`
- **THEN** scrape uses that channel id so the widget can mount under the author-required rule

#### Scenario: Watch-main may use ytInitialData for author ids
- **WHEN** watch-main DOM does not expose author channel ids but script `ytInitialData` for the current video does
- **THEN** scrape uses those channel ids so the editable widget can mount under the author-required rule

#### Scenario: Home may use ytInitialData for author ids
- **WHEN** home card DOM has only a `/@…` author link but script `ytInitialData` has a lockup `browseId` for that card’s video id
- **THEN** scrape uses that channel id so the readonly widget can mount under the author-required rule

#### Scenario: Channel tab under /channel/ path
- **WHEN** the user is on a channel videos URL whose path is `/channel/UC…` (not only `/@…`) and a card scrape yields video id/title plus author id
- **THEN** the readonly rating widget may mount for that card

#### Scenario: No scrapable author skips inject for now
- **WHEN** a card or watch scrape yields a video id/title but no author id
- **THEN** the rating widget is not mounted for that item under the current rule

### Requirement: Watch-main injects for multi-author videos
On the watch main surface, when the page exposes multiple co-authors for the current video, the system MUST still show the editable video rating widget and use those co-author ids when saving. Co-author channel ids MAY be read from script `ytInitialData` when the visible owner chrome does not expose per-author `/channel/UC…` hrefs.

#### Scenario: Collab watch scrape yields all co-author ids
- **WHEN** watch-main scrape runs on a watch page whose owner UI exposes multiple co-authors (including when the classic single-author channel-name control is hidden or absent)
- **THEN** the scrape result includes each of those co-author channel ids

#### Scenario: Collab watch page shows editable widget
- **WHEN** the user opens a watch URL whose owner UI exposes multiple co-authors
- **THEN** the editable watch-main video rating widget is present
- **AND** saving a rating associates the video with each scraped co-author id
