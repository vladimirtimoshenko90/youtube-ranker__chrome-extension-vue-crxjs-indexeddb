# surface-injection Specification

## Purpose

Covers scraping video metadata from page surfaces and injecting rating UI, with one lightweight happy-path fixture check per existing injection surface.

## Requirements

### Requirement: Happy-path scrape per injection surface
For each existing scrape/inject surface (home, search, watch-main, watch-sidebar, channel), given that surface’s shortcut happy-path fixture, scrape MUST return a video id, a non-empty title, and at least one author with a valid channel id.

#### Scenario: Home happy-path fixture scrapes successfully
- **WHEN** home scrape runs against the home happy-path fixture on the home path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose id matches a channel id (`UC…`)

#### Scenario: Search happy-path fixture scrapes successfully
- **WHEN** search scrape runs against the search happy-path fixture on a results path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose id matches a channel id (`UC…`)

#### Scenario: Watch-main happy-path fixture scrapes successfully
- **WHEN** watch-main scrape runs against the watch-main happy-path fixture with a watch URL containing `v=`
- **THEN** the result includes that video id, a non-empty title, and at least one author whose id matches a channel id (`UC…`)

#### Scenario: Watch-sidebar happy-path fixture scrapes successfully
- **WHEN** watch-sidebar scrape runs against the watch-sidebar happy-path fixture on a watch path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose id matches a channel id (`UC…`)

#### Scenario: Channel happy-path fixture scrapes successfully
- **WHEN** channel scrape runs against the channel happy-path fixture on a channel or `@` path
- **THEN** the result includes a video id, a non-empty title, and at least one author whose id matches a channel id (`UC…`)

### Requirement: Happy-path inject per injection surface
For each existing scrape/inject surface, when scrape succeeds on that surface’s happy-path fixture, the surface handler MUST mount rating UI so a `.rating-root` is present under that surface’s inject target.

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

#### Scenario: Inject on channel happy-path fixture
- **WHEN** the channel handler runs on the channel happy-path fixture after a successful scrape
- **THEN** a `.rating-root` is present under the channel inject target

### Requirement: Surface handlers work without the polling loop
Each surface handler MUST be invocable without the content-script interval so fixture tests can call it directly.

#### Scenario: Handlers invoked without interval
- **WHEN** any surface handler is called once on its loaded happy-path fixture
- **THEN** scrape and inject for that call do not require the content-script interval to be running

### Requirement: Watch-main scrape after SPA home navigation
When the watch page was reached via client-side navigation from home (watch-shaped script `ytInitialData` absent or unusable; owner chrome exposes handle/`@` without a `/channel/UC…` href), watch-main scrape MUST still return the current video id, a non-empty title, and at least one author with a valid channel id (`UC…`) whenever that id is available elsewhere on the watch page for the current video.

#### Scenario: Handle-only owner with channel id elsewhere on watch page
- **WHEN** watch-main scrape runs on a watch URL with `v=` against a fixture where the owner link is handle-only, script `ytInitialData` is not watch-shaped for that video, and a `/channel/UC…` reference for the owner is present on the watch page
- **THEN** the result includes that video id, a non-empty title, and at least one author whose id matches that channel id (`UC…`)

#### Scenario: Watch-main inject after SPA-shaped scrape succeeds
- **WHEN** the watch-main handler runs on that same fixture after a successful scrape
- **THEN** a `.rating-root` is present under the watch-main inject target
