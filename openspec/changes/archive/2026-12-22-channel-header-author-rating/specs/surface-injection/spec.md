# Spec Delta

## ADDED Requirements

### Requirement: Channel header is a supported author-rating injection location
On a channel page (`/@…` or `/channel/UC…`), the page header MUST be a supported injection location on every channel tab where `#page-header` is present. The header handler MUST read the page author from the live header display name and `.ytPageHeaderViewModelContentMetadata` `@handle` text. The alias MUST be that handle only, never a `UC…` id or a name-only invention. The header handler MUST be invocable without the content-script interval.

#### Scenario: Header handler mounts on a channel page with live header chrome
- **WHEN** the channel header handler runs on a channel fixture whose `#page-header` exposes a display name and live `@handle` text
- **THEN** a header author-rating widget is present under `#page-header`

#### Scenario: Header handler is callable without the interval
- **WHEN** the channel header handler is called once on that loaded fixture
- **THEN** header scrape and inject for that call do not require the content-script interval to be running

#### Scenario: Missing header skips inject
- **WHEN** the channel header handler runs and `#page-header` is absent
- **THEN** no header author-rating widget is mounted
- **AND** no inject-failure alert is mounted for the header

### Requirement: Channel header inject skips quietly when the handle is missing
When `#page-header` is present but the header cannot yield a display name plus usable `@handle`, the header handler MUST NOT mount a header author-rating widget and MUST NOT mount an inject-failure alert. If a header author-rating widget is already present, the handler MUST remove it.

#### Scenario: Unusable header identity skips without an alert
- **WHEN** the channel header handler runs on a channel fixture whose page header cannot yield a display name plus `@handle`
- **THEN** no header author-rating widget is present under `#page-header`
- **AND** no inject-failure alert is present under `#page-header`

#### Scenario: Later header miss removes a stale widget
- **WHEN** a header author-rating widget is already mounted and a later handler invocation cannot yield a display name plus `@handle`
- **THEN** that header author-rating widget is no longer present
- **AND** no inject-failure alert is present under `#page-header`

### Requirement: Channel header inject is idempotent and alias-aware
A mounted header author-rating widget for the current header alias MUST suppress a second header mount. If a later header-handler invocation finds a mounted header widget whose alias differs from the current header handle, the handler MUST replace that stale widget with one for the current alias.

#### Scenario: Second header inject does not duplicate the widget
- **WHEN** the channel header handler runs again while a header author-rating widget for the current alias is already present
- **THEN** `#page-header` still has exactly one header author-rating widget

#### Scenario: Header alias change replaces the stale widget
- **WHEN** a header author-rating widget is mounted for alias A and a later handler invocation reads header alias B
- **THEN** the header widget for alias A is no longer present
- **AND** a header author-rating widget for alias B is present under `#page-header`

### Requirement: Channel video widgets stay video-only
On a channel page, lockup-card and featured-video rating widgets MUST show video-rating UI and MUST NOT show author-average rating rows, including when the scraped authors have stored averages and including after a later author-review notification for a scraped alias. Channel card author scrape MUST stay unchanged.

#### Scenario: Channel happy-path card does not show author averages
- **WHEN** the channel card handler runs on the channel happy-path fixture and the scraped author has a stored average
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Byline-less channel card does not show author averages
- **WHEN** the channel card handler runs on the no-card-author fixture and the header author has a stored average
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Featured video widget stays video-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Later author-review notification keeps a channel card video-only
- **WHEN** a channel card `.rating-root` is mounted with a stored average for a scraped alias and a later author-review notification arrives for that alias
- **THEN** no author-average rating row is present under that `.rating-root`

## MODIFIED Requirements

### Requirement: Happy-path inject per injection surface
For each existing scrape/inject surface, when scrape succeeds on that surface’s happy-path fixture, the surface handler MUST mount rating UI so a `.rating-root` is present under that surface’s inject target. On watch-sidebar and on channel lockup cards, that mount MUST show video-rating UI and MUST NOT show author-average rating rows.

#### Scenario: Inject on home happy-path fixture
- **WHEN** the home handler runs on the home happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the home inject target

#### Scenario: Inject on search happy-path fixture
- **WHEN** the search handler runs on the search happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the search inject target

#### Scenario: Inject on watch-main happy-path fixture
- **WHEN** the watch-main handler runs on the watch-main happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target

#### Scenario: Inject on watch-sidebar happy-path fixture
- **WHEN** the watch-sidebar handler runs on the watch-sidebar happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-sidebar inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

#### Scenario: Inject on channel happy-path fixture
- **WHEN** the channel handler runs on the channel happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target
- **AND** video-rating UI is present under that `.rating-root`
- **AND** no author-average rating row is present under that `.rating-root`

### Requirement: Channel featured video is a supported injection location
On a channel page (an `/@…` or `/channel/UC…` path), the featured video player at the top of the channel Home tab MUST be a supported injection location in addition to the channel lockup cards. The featured-video handler MUST reuse the channel surface's read-only widget and MUST NOT make the widget editable (non-watch contexts stay read-only). The featured-video widget MUST show video-rating UI and MUST NOT show author-average rating rows.

#### Scenario: Featured video present on channel Home
- **WHEN** the channel handler runs on a channel Home fixture that contains the featured-video player renderer
- **THEN** a `.rating-root` is present at the featured-video injection location

#### Scenario: Featured video widget is read-only
- **WHEN** the featured-video `.rating-root` is mounted on a channel page
- **THEN** no editable rating controls are present in that widget, matching the channel-card widget behavior
- **AND** no author-average rating row is present under that `.rating-root`
