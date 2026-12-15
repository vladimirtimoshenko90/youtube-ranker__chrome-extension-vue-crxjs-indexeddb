# Design

## Context

See proposal.md — Why (YRC-12 and subtasks YRC-36–YRC-40). Commits 1–8 landed the video-centric stores, SW/client, overview, shared UI, watch-main multi-author scrape, and readonly-surface channel-id scrape. Remaining work (tasks Commit 9–12): `VIDEO_REVIEW_CHANGED` broadcasts; upsert refresh for authors dropped from a video; simplify `deleteAuthor` to sole-owned deletes only (current storage still unlinks shared videos — replace that); fixture-backed watch-main multi-author scrape/inject unit tests (collab DOM not covered by single-author fixtures).

**Naming:** Keep entity type/file names (`AuthorReview.ts`, `VideoReview.ts`). Prefer short entity fields: PK `id` on both (YouTube video id / channel `UC…`), AuthorReview `name` (not `authorName`), VideoReview `title` (not `videoTitle`). Keep `rating`, `skipped`, `comment`, `lastUpdated` on `VideoReview`. Do not rename types to `Author` / `Video`. Introduce a sibling `videoReviews` store; keep the `authorReviews` store name. **One** DB config + manager for both stores: rename `AuthorReviewsDbConfig` / `AuthorReviewsDbManager` → unprefixed `dbConfig.ts` (`DB_CONFIG`) / `dbManager.ts` (`dbManager`); IndexedDB database name `authorReviewsDb` → `rankerDb`. Keep `authorReviews.storage.ts` unless imports force otherwise.

## Goals / Non-Goals

**Goals:**

- Video-centric persistence: first-class `VideoReview` rows with `authorIds[]` (1..N).
- `AuthorReview` as author directory (`id`, `name`, `alias`, `lastUpdated`, `averageRating`, `videoCount`) with protective upsert + average/`videoCount` refresh on every video save/delete (no nested `reviews[]`).
- `VideoReview.lastUpdated` sorts an author’s videos (newest activity first).
- Watch-main multi-author scrape so editable rating works on collabs.
- Show video rating chrome and every co-author’s average on inject/overview.
- Collab-safe delete-author from overview: delete sole-owned videos only; leave shared/multi-author videos untouched.
- Broadcast video + author changes to open YouTube inject surfaces (many tabs); overview is load-on-open / local after its own actions — not a real-time broadcast consumer. Extend existing SW client/handlers/broadcasts/injectRatings — no parallel stack.

**Non-Goals:**

- Renaming `AuthorReview` / `VideoReview` types or entity files.
- Prefixed fields (`videoId`, `authorId`, `authorName`, `videoTitle`) — use `id` / `name` / `title` instead.
- Separate DB config/manager per store, or keeping the misleading `AuthorReviewsDb*` / `authorReviewsDb` names.
- Data migration or dual-write (DB already cleared; never production-installed).
- Solve unrelated watch lifecycle tickets.
- Add state libraries.

## Decisions

### 1. Two stores; rating on VideoReview; average on AuthorReview

Keep entity type names; short field names; change shape and store layout:

```text
+---------------------------+          multiEntry index
| videoReviews              |          on authorIds
| (entity: VideoReview)     |                |
|---------------------------|                v
| PK  id          (video)   |     +---------------------------+
|     title                 |     | authorReviews             |
|     rating                |     | (entity: AuthorReview)    |
|     skipped               |     |---------------------------|
|     comment               |     | PK  id          (UC...)   |
|     lastUpdated           |     |     name                  |
|     authorIds[]  ---------+---->|     alias                 |
+---------------------------+     |     lastUpdated           |
                                  |     averageRating         |
                                  |     videoCount            |
                                  +---------------------------+

N authors per VideoReview via authorIds[];
"videos for author X" = multiEntry lookup on authorIds.
Rating lives on VideoReview; averageRating + videoCount live on AuthorReview.
Field map: videoUrl->id, authorUrl->id, authorName->name, videoTitle->title.
Keep rating, skipped, comment, lastUpdated.
Add authorIds[], alias, averageRating, videoCount; drop reviews[]; add videoReviews store.
```

- **Why**: Mirrors YouTube (video has owners); one rating write; overview can `getAll(authorReviews)` with denormalized averages and counts (no N+1); short `id`/`name`/`title` fields per product preference; type/file names stay familiar.
- **Alternatives**: Prefixed `videoId`/`authorId`/`authorName`/`videoTitle` — rejected; rename entities to `Video`/`Author` — rejected; videos-only store; `videoIds` on authors; fan-out nested copies; compute average/count on every overview read — rejected for list cost.

### 1b. `lastUpdated` on VideoReview and AuthorReview

- Set/refresh `VideoReview.lastUpdated` on every rate/skip/update of that video.
- Set/refresh `AuthorReview.lastUpdated` on protective author upsert in the same write path.
- **Use**: sort an author’s video list by `VideoReview.lastUpdated`. Author `lastUpdated` is available for author-list ordering later.
- Optional index on `videoReviews.lastUpdated` only if querying needs it; in-memory sort of an author’s video set is enough for v1 scale.

### 1c. Persist `alias` + protective AuthorReview upsert + average refresh

```
rate/skip VideoReview V with authors [A, B, ...]
  load existing V (if any); capture previousAuthorIds
  upsert VideoReview V (lastUpdated, authorIds from scrape list)
  for each author in scrape list:
    protective upsert AuthorReview (create | refresh name/alias/lastUpdated)
    recompute/persist videoCount + averageRating
  for each authorId in previousAuthorIds not in scrape list:
    if author has no remaining linked videos: delete AuthorReview
    else: recompute/persist videoCount + averageRating

delete VideoReview V
  load V (capture authorIds)
  delete V
  for each authorId in captured list:
    if author has no remaining linked videos: delete AuthorReview
    else: recompute/persist videoCount + averageRating
```

- Scrape/pass `{ id, name, alias? }` per co-author; store `alias` when known (nullable if a surface cannot scrape it).
- Recompute `videoCount` and `averageRating` from `videoReviews` via `authorIds` multiEntry index (do not ±1 — avoids drift). `videoCount` includes skipped; `averageRating` uses non-skipped numerics only.
- If an author still has linked videos but no non-skipped numeric ratings after refresh, persist `averageRating` as `null` (or omit); do not invent `0`. `videoCount` stays > 0 in that case.
- Authors **dropped** from a video’s `authorIds` on upsert get the same orphan-delete / recompute treatment as after `deleteVideoReview`.
- On delete, load the existing `VideoReview` first so its `authorIds` still drive refresh after the row is removed. For each listed author: if they have **no remaining linked videos** (rated or skipped), **delete that `AuthorReview` immediately**; otherwise refresh `videoCount` / `averageRating` / `lastUpdated` as usual.
- Never assume the `AuthorReview` row already exists or that stored name/alias are still current.
- Channel links may use `/@alias` when present, else `/channel/{id}`.
- No `videoCount` (or similar) on `VideoReview` — overview needs the author-side denorm only.

### 1d. Delete AuthorReview from overview (sole-owned only)

**Rule:** Load every VideoReview that lists A. **Fully delete only videos that belong to A alone.** Shared/multi-author videos are **not modified** (no unlink, no co-author recompute). Then delete AuthorReview A.

```
delete AuthorReview A
  load all VideoReviews whose authorIds include A
  for each VideoReview V:
    if V.authorIds == [A] only:
      delete V
      // SW: VIDEO_REVIEW_CHANGED(null, V.id)
    else:
      leave V unchanged
  delete AuthorReview A
  // SW: AUTHOR_REVIEW_CHANGED(null, A)
```

- Co-author denorms do not change on this path (shared videos still list them with the same rating) → no co-author author-broadcast required for delete-author.
- **Trade-off**: shared videos may still list deleted author id A in `authorIds` until a later rate/skip re-save refreshes the list. Inject already skips missing AuthorReview rows; acceptable vs unlink complexity.
- **Why**: Simple “remove this author” = drop their sole videos + directory row; keep collab ratings intact for everyone else without rewriting shared rows.
- **Alternatives rejected**:
  - Delete every video that lists A (including collabs) — punishes co-authors
  - Unlink A from shared `authorIds` + recompute/broadcast co-authors — extra consistency surface; not needed if shared rows are left alone
- Overview confirm copy: sole-owned videos deleted; shared collab videos left unchanged.

### 2. MultiEntry index on `videoReviews.authorIds`

- **Why**: “Videos for author X” without loading the whole DB; IndexedDB supports `multiEntry` on a `string[]`.
- **Alternative**: Store `videoIds` on `AuthorReview` — rejected for write amplification and poorer video→authors locality.

### 3. Greenfield schema (no migration) + neutral DB modules

- **Why**: Extension never went to production / was never installed elsewhere; developer already deleted IndexedDB manually. Reshape stores and id keys in a single DB config/manager — no convertors, dual-write, or upgrade wipe path.
- Rename DB modules away from `AuthorReviews*`: both stores belong to one ranker DB, not an “author reviews” DB.
- Aligns with preferring YouTube ids over URLs for this cut (YRC-13 spirit) without a migration plan.

```text
infrastructure/storage/db/
  dbConfig.ts     // DB_CONFIG: name "rankerDb", stores authorReviews + videoReviews
  dbManager.ts    // dbManager opens rankerDb

(was AuthorReviewsDbConfig.ts / AuthorReviewsDbManager.ts / authorReviewsDb)
```

### 4. Identity: `id` on both entities

- Sanitize watch/list URLs to extract `v=` for `VideoReview.id` when reading the page; do not use dirty full URLs as PK.
- `AuthorReview.id` from `browseId` / microdata identifier; `name` and `alias` from scrape on upsert.
- Drop nested `AuthorReview.reviews[]`; association is only via `VideoReview.authorIds`.

### 5. Client/SW API shape

Extend `serviceWorkerClient` + matching SW actions (replace authorUrl-centric rate/get/delete with video `id` + `authors: { id, name, alias? }[]` inputs). Broadcast both:
- `AUTHOR_REVIEW_CHANGED` — author denorms / directory (on rate/skip/delete-video author refresh; on delete-author, broadcast deleted author as `null` only — co-authors unchanged)
- `VIDEO_REVIEW_CHANGED` — video rating row (`entity` or `null` + `videoId`) on rate/skip, delete-video, and sole-owned videos removed by delete-author

Deliver both broadcasts to YouTube tabs only (same `tabs.sendMessage` audience as today). Open inject surfaces listen for the video/authors they show so many simultaneous YouTube windows stay in sync. Overview / author-overview are opened rarely and MUST NOT depend on these broadcasts — they load fresh on open and refresh locally after their own mutations. Keep message-action style; no new framework. Adapt parameter names only where they still mean URL keys.

### 6. Content-script author extraction

- Collab owner UI (avatar stack / attributed name / hidden `ytd-channel-name`): parse current video’s co-authors list (dialog / owner renderer data), not a global page search for “Соавторы” (SPA residue risk).
- Single-author: classic owner link + channel id from microdata/player fields + alias from `/@…` when present.
- Pass full author list (`id`, `name`, `alias?`) into inject/rate; watch-main must not early-return when classic channel-name link is absent.
- Other surfaces: best-effort author list (often one); alias optional per surface. **For now (default path):** require at least one scrapable author `id` to mount — author averages matter more than a video-only widget; do not invent authors or mount with an empty `authors` list. **Later (escape hatch):** a future change MAY allow inject/rate flows for cards where authors are not scrapable; keep scrape/inject shaped so that relaxation does not need a redesign.
- Readonly cards (home / search / watch-sidebar / channel): when the visible DOM only has `/@handle` or a plain channel name, read stable channel id (`browseId` / `UC…`) from the card’s or page’s data payload (same family of sources as watch-main). Keep `/@` as alias only. Channel tab handler MUST run for `/channel/UC…` paths as well as `/@…`.

**Watch-main multi-author fixture tests (Commit 12):** Existing `tests/content-scripts/watch-main` fixtures (`happy-path`, `nav-after-home`) are single-author owner shapes. Add a collab scenario under the same loader (`loadFixture('watch-main', '<scenario>')`) that mirrors real multi-author DOM/JSON: classic `ytd-channel-name` hidden or absent as on collabs; co-authors available via `ytd-video-owner-renderer` owner data and/or watch-shaped `ytInitialData` `videoOwnerRenderer` with the dialog `listItems` path (`showDialogCommand` → `listViewModel.listItems`) that `authorsFromOwnerRenderer` already parses. Scrape test must assert **2+** distinct `UC…` author ids (not only “≥1”). Inject test on the same fixture must mount `.rating-root` under the watch-main target so the author-required gate still passes when classic channel-name DOM is missing. Keep arrange/act/assert and `npm test` green.

### 7. Read path for inject lists

Batch load `VideoReview`s by `id` for on-screen cards; batch-load `AuthorReview`s for listed `authorIds` to render each average alongside the video rating.

### 8. Overview

- Authors-first list of `AuthorReview` with `averageRating` and `videoCount` (no per-row video query for the count); on expand, load `VideoReview`s by multiEntry index sorted by `lastUpdated`. Prefer `/@alias` when present.
- Delete-author action uses sole-owned-only deletion in §1d (storage API + confirm copy).

## Risks / Trade-offs

- **[Risk] YouTube DOM/JSON for co-authors changes** → Isolate scrape helpers per surface; lock the collab path with a watch-main multi-author fixture + scrape/inject unit tests (Commit 12); still manually spot-check live 1-/2-/4-author pages when YouTube markup drifts.
- **[Bug] Readonly surfaces often fail to inject** → Home / search / watch-sidebar / channel cards frequently expose only a channel handle or a plain name in the DOM, not a stable channel id (`UC…`). Under the author-required rule, scrape returns null and the rating widget does not mount. Watch-main still works because owner/page payloads carry channel ids. **Fix in Commit 8:** read channel ids from per-card / page data payloads (do not invent authors; `/@` stays alias-only). Also allow channel tab URLs under `/channel/UC…`, not only `/@…`.
- **[Trade-off] Author-required inject is the strong default, not an eternal hard law** → v1 fails closed without author id; leaving room later for author-less video-only inject if product wants it — storage already rejects rate/skip with zero authors until that path is designed.
- **[Risk] Missing alias on some surfaces** → Allow null alias; still upsert name/id; links fall back to `/channel/{id}`.
- **[Risk] Average / videoCount drift if a write skips refresh** → Keep upsert + recompute of both fields inside the single rate/delete storage API (recompute from index, not ±1). Upsert must also refresh authors dropped from `authorIds`.
- **[Trade-off] Delete-author leaves deleted id on shared videos** → Accepted; avoids unlink/recompute/broadcast complexity. Next video save can refresh `authorIds` from scrape.
- **[Risk] Dense UI for many co-authors** → Accept for v1 (N ≤ ~10); compact layout later if needed.
- **[Risk] Greenfield wipe** → Acceptable: no production installs; document that nested `AuthorReview.reviews[]` is abandoned.
- **[Trade-off] AuthorReview without nested reviews** → Name is slightly historical; kept for continuity with existing files/types.
- **[Trade-off] Short `id` on both entities** → Disambiguate by type/context (`VideoReview.id` vs `AuthorReview.id`); avoid prefixed field names per preference.

## Migration Plan

None. Greenfield: reshape DB config for `videoReviews` + `authorReviews` (+ multiEntry index, `averageRating`, `videoCount`) under `dbConfig` / `dbManager` / `rankerDb`, and cut code over. Edit `VideoReview.ts` / `AuthorReview.ts` in place. No import from the old nested shape, no rollback/restore of old rows. Authors without an average/count get values on the next linked video write (recompute).

## Open Questions

- None.
