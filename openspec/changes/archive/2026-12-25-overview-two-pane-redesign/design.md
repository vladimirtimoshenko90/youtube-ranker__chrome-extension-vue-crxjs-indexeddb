# Design

## Context

See proposal.md — Why (**YRC-55**). Overview and author-overview are separate extension HTML pages. Both mount shared `AuthorCard`, which combines an accordion header, lazy `getVideosByAuthor`, and delete author/review. Shared `styles.css` caps `.page` at `max-width: 960px`. Overview loads authors with `listAuthors()` and sorts newest `lastUpdated` first. Author-overview reads `alias` from the query string and shows one always-expanded card. YouTube injects still open author-overview in a new tab through `openAuthorOverview`. Pages talk to storage only through `serviceWorkerClient`. `AuthorReview` has no image field. `vitest.config.ts` includes only `tests/content-scripts/**`.

## Goals / Non-Goals

**Goals:**

- Full-tab two-pane overview with a quiet, low-contrast catalog look.
- One shared author-detail surface for overview’s right pane and author-overview.
- Stub avatars in a fixed slot for later channel images.
- Keep existing list/load/delete behavior on the current `serviceWorkerClient` actions.

**Non-Goals:**

- Vue Router, a state library, or new storage/SW APIs.
- Real channel image scrape or IndexedDB fields.
- Search, export/import, or a card grid.
- Changing YouTube inject navigation.

## Decisions

1. **Two-pane overview, no accordion**  
   Overview keeps the author list visible and shows one selected author’s videos in the other pane. Selecting a row swaps the video pane. Opening overview selects the first author after the existing newest-`lastUpdated` sort.  
   *Alt rejected:* keep expand-under-row — full-width accordion rows leave a sparse middle or a cramped inner list.  
   *Alt rejected:* 3–4 column author cards — videos do not fit in a tile, and logos are not stored yet.  
   *Alt rejected:* overview click opens author-overview in a new tab — YouTube already does that; overview browsing should stay in one tab.

2. **Replace `AuthorCard` with list + detail components**  
   Split the accordion card: `AuthorList` / `AuthorListItem` for overview rows, `AuthorDetail` for header + videos, `AuthorAvatar` for the stub slot. `AuthorDetail` owns `getVideosByAuthor`, delete review, and delete author, and emits `author-updated` like today’s card. Author-overview mounts `AuthorDetail` only. Drop page use of `ExpandToggle` with `AuthorCard`. Keep and restyle `VideoReviewsTable` / `VideoReviewRow`.  
   *Alt rejected:* add `alwaysExpanded` / pane flags to `AuthorCard` — the two-pane layout is a different structure, not another card mode.

3. **Stub avatar from the author name**  
   `AuthorAvatar` renders a fixed-size circle with the first character of `name` (fallback `?`). No network image, no new stored field. Later logo work swaps the same slot to an image URL.  
   *Alt rejected:* leave an empty box — the user asked for stub images now.  
   *Alt rejected:* fetch YouTube avatars in this change — that needs scrape, storage, and likely host permissions.

4. **Full-tab shell and reserved toolbar**  
   Remove the 960px `.page` cap. Overview gets a header with title plus author and video totals (`videoCount` summed from the listed authors) and an empty toolbar row for later **YRC-57** / **YRC-56**. Author-overview uses the same full-tab padding and detail chrome, without the author list. Visual tone: gray canvas, hairline borders, charcoal text, muted secondary, no heavy card shadows, no default full YouTube URLs on rows. Channel name still links to `https://www.youtube.com/@{alias}`.  
   *Alt rejected:* keep the 960px column and only restyle cards — that leaves the empty sides this ticket is for.

5. **Delete author lives on the detail header**  
   List rows stay compact: stub, name, count, stars. Delete author stays available on the selected author’s detail header, with the existing confirm copy. After delete, overview removes that author and selects the new first remaining author, or shows empty. Delete review stays on each video row.  
   *Alt rejected:* keep a delete icon on every list row — noisier, and the selected author is already the action target.

6. **Narrow layout stacks at a CSS breakpoint**  
   Below about 800px width, stack list above videos with CSS. No separate mobile page.  
   *Alt rejected:* hide the list behind a drawer — extra chrome for a personal extension tab.

7. **Automated checks**  
   Widen `vitest.config.ts` to include `tests/pages/**` and add focused Vue mounts for overview selection, skip-only stars hidden, stub avatar present, and author-overview detail. Keep content-script tests unchanged. Storage stays mocked through the existing chrome stub pattern where pages call `serviceWorkerClient`.  
   *Alt rejected:* rely on content-script tests only — they never mount these pages.

## Risks / Trade-offs

- **[Risk] Overview no longer expands several authors at once** → Accepted: one selected author keeps the catalog readable; the list stays visible for switching.
- **[Risk] Summing `videoCount` double-counts collab videos across authors** → Mitigation: header totals can show author count as the primary figure; if a video total is shown, label it as the sum of author `videoCount` values, or show author count only.
- **[Risk] Stub initials collide for similar names** → Accepted until real images exist.
- **[Trade-off] Author-overview is restyled in an overview ticket** → Accepted so the two pages stay one family.
- **[Risk] Page tests need chrome/`serviceWorkerClient` stubs** → Mitigation: reuse `tests/content-scripts/_stubs/chrome.stub.ts` or a thin page stub; keep cases to the spec scenarios above.

## Migration Plan

- No IndexedDB or message-API migration.
- Refresh the existing unpacked extension load; do not reinstall.

## Open Questions

- None. Two-pane layout, stub avatars, shared detail surface, and author-overview restyle were decided in exploration.
