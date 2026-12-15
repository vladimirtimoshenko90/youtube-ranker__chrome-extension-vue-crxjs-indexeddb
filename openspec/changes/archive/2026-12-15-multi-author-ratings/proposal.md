# Proposal

## Why

**YRC-12** (subtasks **YRC-36** data layer, **YRC-37** rating picker for any author count, **YRC-38** persist/recalculate author averages, **YRC-39** display all author averages on UI, **YRC-40** overview authors-first with ratings): Watch-page collab videos break rating injection because the app assumes a single author, and IndexedDB nests each `VideoReview` under one `AuthorReview` keyed by `authorUrl`. Ship the full multi-author story in one change — video-centric storage, working rating UI on collabs, author averages, and overview.

## What Changes

- **BREAKING** (greenfield): Reshape existing `VideoReview` / `AuthorReview` entities and storage (keep those type names and files) into two IndexedDB stores — `videoReviews` (rating source of truth + `authorIds[]` + `lastUpdated`) and `authorReviews` (directory: `id` + `name` + `alias` + `lastUpdated` + `averageRating` + `videoCount`; drop nested `reviews[]`). One shared DB config + manager (rename `AuthorReviewsDb*` → unprefixed `dbConfig` / `dbManager`; DB name `authorReviewsDb` → `rankerDb`). No data migration; local DB was cleared manually / extension never shipped.
- Both entities use PK field `id` (YouTube video id on `VideoReview`; channel `UC…` on `AuthorReview`), replacing `videoUrl` / `authorUrl`. Author display field is `name` (replacing `authorName`). Video title field is `title` (replacing `videoTitle`). Persist scraped `@alias` when available for `/@…` channel URLs.
- Rating / skip / delete a video updates one `VideoReview` row and **protectively upserts** every listed `AuthorReview` (create if absent; refresh `name` / `alias` / `lastUpdated` if present), then recalculates each author’s `averageRating` (mean of linked non-skipped video ratings) and `videoCount` (number of linked `VideoReview`s, including skipped — for overview without N+1). On **delete**, if an author then has no remaining linked `VideoReview`s, delete that `AuthorReview` immediately.
- Content-scripts (especially watch-main) extract **all** co-authors when present and pass them into rate/load APIs; restore editable widget on multi-author watch pages.
- Fixture-backed unit tests for watch-main **multi-author** scrape and inject: collab owner DOM/JSON differs from single-author (`ytd-channel-name` often hidden; co-authors come from owner-renderer dialog / `ytInitialData`), so today’s single-author fixtures do not lock that path.
- Inject/watch UI shows the video rating picker/display **and** every co-author’s `averageRating`.
- Overview / author-overview list `AuthorReview`s with `averageRating` and `videoCount`; expand loads that author’s `VideoReview`s sorted by `lastUpdated`; prefer `/@alias` links when present.
- Deleting an `AuthorReview` from overview: load that author’s videos; **fully delete only sole-owned ones**; **do not modify shared/multi-author videos** (leave their `authorIds` and rating as-is — co-author denorms unchanged). Then delete the `AuthorReview`. Accept that shared rows may still list the deleted author id until a later video re-save. Do not wipe shared collab videos for other authors.
- Extend `serviceWorkerClient` + SW storage handlers/broadcasts for the new shape (no parallel client).
- Fix readonly-surface inject: home / search / watch-sidebar / channel must scrape stable channel ids (`UC…`) from card/page data when the DOM only shows handle or name (watch-main already works).

### Out of scope

- Renaming entities/files away from `AuthorReview` / `VideoReview` (or inventing parallel `Author` / `Video` types).
- Inventing prefixed field aliases (`videoId` / `authorId` / `authorName` / `videoTitle`) instead of `id` / `name` / `title`.
- Leaving old `AuthorReviewsDb*` / `authorReviewsDb` names in place (rename to `dbConfig` / `dbManager` / `rankerDb` is required). Optional: leave `authorReviews.storage.ts` / SW cache filenames as-is unless a path break forces a rename.
- Any migration, dual-write, or compatibility with the old nested `AuthorReview.reviews[]` shape.
- Broader YRC-13 URL cleanup beyond the id keys introduced here.
- Unrelated watch bugs (e.g. YRC-17 navigation widget lifecycle).

## Capabilities

### New Capabilities

- `multi-author-ratings`: Persist video ratings linked to one or more authors; maintain an author directory via protective upserts; compute and store author averages; show all co-author averages on inject/overview.

### Modified Capabilities

- `video-ratings`: Clarify that a rated/skipped video is a first-class stored `VideoReview` (not only a child of a single author); fractional / whole-star / skip rules still apply to that record.

## Impact

- **Primary layers**: `infrastructure` (reshape existing storage entities/files, DB config/manager), `service-worker` (storage messages, cache, broadcasts), `content-scripts` (author extraction + inject props), `pages` (overview / author-overview), shared inject UI via client.
- **APIs**: extend `serviceWorkerClient` rate/get/delete/list actions and matching SW handlers — do not invent a parallel stack.
- **Risk**: Codebase-wide storage/API cutover; no installed-user migration burden (greenfield).
