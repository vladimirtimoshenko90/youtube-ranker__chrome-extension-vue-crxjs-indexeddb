# Proposal

## Why

**YRC-54** (under **YRC-41** stabilize surface injection): On some channel pages, lockup cards omit the per-video author byline even though the page header still shows the channel name and `@handle`. Channel scrape then returns an empty authors list, so the readonly widget can show video rating UI without the author-average row. Other channel pages still render a card `/@…` author link, so author ratings appear as usual.

After the first header-fallback apply, live channel pages still hide the author-average row. Compact header ContentMetadata concatenates `@handle` with subscriber and video counts, so the alias parse can swallow those counts. Byline-less cards still show a first metadata row of views/age with no card `/@…` link. The current no-card-author fixture hides both facts because its header handle sits alone.

## What Changes

- On **channel cards only**, keep classify-then-route: collab cards still take co-authors from lockup `ytInitialData`; single-author cards still take a card DOM `/@…` alias when that byline exists.
- When a **single-author** card has video id/title but no card `/@…` author link, scrape the channel page header for display name plus `@handle` text and use that as the card author.
- Read the header alias from the live `@handle` text only. Live `.ytPageHeaderViewModelContentMetadata` also holds delimiter, verified icon, and subscriber/video counts; concatenated metadata `textContent` MUST NOT become the alias.
- Treat a card as having a byline only when the card has a `/@…` author link. A first metadata row of views/age is a miss, then header fallback.
- Keep the existing channel author-less mount when the header also cannot yield an alias.
- Update the channel no-card-author fixture from live compact header chrome: `@handle` concatenated to subscriber/video count digits in ContentMetadata `textContent`, and a views/age card row with no card `/@`. Keep fixture content truncated and neutral.
- Add or tighten scrape/inject unit tests so the no-card-author alias must equal the header handle even when header metadata also contains counts, and so a views/age card row is a byline miss.
- Pin the header reader to live channel header chrome: display name from `#page-header` plus live `@handle` text in `.ytPageHeaderViewModelContentMetadata`. Collab cards must not take the header as a co-author source.
- Update `multi-author-ratings` and `surface-injection` so channel single-author scrape may use the header handle after a card DOM miss, so that handle stays exact when header counts are present, and so card `/@…` still wins when present.
- Update the `loadFixture` author-source comment so it is no longer described as DOM-only `/@…` for every channel fixture.

### Out of scope

- Home, search, watch-main, watch-sidebar, or channel featured-video author scrape
- Using the channel header as a collab / multi-author source
- Per-lockup `ytInitialData` avatar `canonicalBaseUrl` as a single-author source
- Inventing aliases from display names, avatar `aria-label`, or `UC…` ids
- Making channel inject editable or allowing author-less saves
- Storage / overview / SW API changes

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Channel single-author scrape uses a card DOM `/@…` link when present, otherwise the channel header name + live `@handle`; the alias is the handle only, including when header ContentMetadata also shows subscriber/video counts; a views/age card row is a byline miss; collab cards still use `ytInitialData` only; empty authors remain allowed only after those paths miss.
- `surface-injection`: Channel single-author author sources add the header fallback after a card `/@…` miss; add no-card-author, card/header mismatch, and header-miss fixture expectations; require the no-card-author fixture to mirror compact live header handle-plus-counts and views/age cards.

## Impact

- **Primary layer:** `content-scripts` (channel-videos scrape; shared alias-from-text helper reuse).
- **Tests / fixtures:** `tests/content-scripts/channel-videos/` scrape and inject tests; `tests/content-scripts/_fixtures/channel-videos/` HTML fixtures; `tests/content-scripts/_fixtures/loadFixture.ts` comment.
- **Specs:** delta updates to `multi-author-ratings` and `surface-injection`.
- No service-worker, pages, or IndexedDB schema changes.
