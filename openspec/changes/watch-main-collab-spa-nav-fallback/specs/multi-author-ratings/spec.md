# Spec Delta

## MODIFIED Requirements

### Requirement: Watch-main injects for multi-author videos
On the watch main surface, when the page is collab-shaped (classic `ytd-channel-name` missing or hidden), the system MUST still show the editable video rating widget and use co-author aliases from script `ytInitialData` collab dialog list items when saving. The watch-shaped owner collab dialog is the primary source; when it is absent or yields no aliases — the SPA-navigation case where the page's script `ytInitialData` belongs to the page the user navigated from — collab dialog list items for the current video id in that script's `videoRenderer` or lockup entries MUST be used as a fallback. Collab watch-main MUST NOT take co-author aliases from owner DOM `/@…` links. Aliases MUST NOT be YouTube channel ids (`UC…`).

#### Scenario: Collab watch scrape yields all co-author aliases
- **WHEN** watch-main scrape runs on a collab-shaped watch page (classic channel-name hidden or absent) and watch-shaped script `ytInitialData` lists co-authors with handle aliases in the owner collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab watch scrape yields aliases from ytInitialData when owner DOM has no /@
- **WHEN** watch-main scrape runs on a collab watch page whose owner chrome has no `/@…` author href (classic channel-name hidden; attributed owner label is a non-href button) and watch-shaped script `ytInitialData` lists co-authors with handle aliases in the owner collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab watch page shows editable widget
- **WHEN** the user opens a collab-shaped watch URL whose co-authors are scrapable via the watch-main `ytInitialData` collab path
- **THEN** the editable watch-main video rating widget is present
- **AND** saving a rating associates the video with each scraped co-author alias in `authorAliases`

#### Scenario: Collab watch scrape after SPA navigation falls back to the from-page script data
- **WHEN** watch-main scrape runs on a collab-shaped watch page reached by client-side navigation, script `ytInitialData` is not watch-shaped for the current video (no owner collab dialog), and that script's `videoRenderer` or lockup entry for the current video id lists co-authors with handle aliases in its collab dialog
- **THEN** the scrape result includes each of those co-author aliases (at least two distinct aliases)
- **AND** those aliases are not channel ids (`UC…`)

#### Scenario: Collab watch scrape reports missing author when both script shapes miss
- **WHEN** watch-main scrape runs on a collab-shaped watch page and no script `ytInitialData` yields collab dialog aliases for the current video id in any shape (watch-shaped owner dialog, `videoRenderer`, or lockup)
- **THEN** the scrape result reports missing author and invents no aliases
