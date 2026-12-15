# Design

## Context

See proposal.md — Why. Today scrape/`AuthorInput`/`AuthorReview` treat YouTube channel id (`UC…`) as primary identity; alias is optional metadata. Inject gates on UC presence, which fails often when DOM only has `/@…`. Storage: `AuthorReview.id` keyPath, `VideoReview.authorIds` multiEntry index. Layers to touch: content-scripts, infrastructure storage + `serviceWorkerClient`, service-worker handlers/cache/broadcasts, overview pages. Operator will wipe IndexedDB; no in-app migration.

## Goals / Non-Goals

**Goals:**
- Single author identity: YouTube handle stored as `AuthorReview.alias` (PK)
- Video↔author links via `VideoReview.authorAliases`
- DOM-only author scrape from `/@…`; drop UC and `ytInitialData` from inject author resolution
- Keep extending existing scrape/inject/`serviceWorkerClient`/SW message surfaces

**Non-Goals:**
- Automated DB migration or dual-read of old UC schema
- Handle-rename merge
- Deleting `ytInitialData.util.ts`
- Author-less inject

## Decisions

### 1. Primary key is `alias`, not overloaded `id`
- **Choice:** `AuthorReview.alias` is IndexedDB `keyPath`; remove `id` and the old nullable `alias` denorm.
- **Why:** Matches product language and avoids “id means UC” confusion.
- **Alternative:** Keep `id` field whose value is the handle — rejected as semantically misleading.

### 2. Store real handles without leading `@`
- **Choice:** Persist `animalplanet` from `/@animalplanet` (decode URI component; strip one leading `@` if present in text helpers).
- **Why:** Matches path scrape and overview URL cleanliness; UI can prefix `@` for display/links.
- **Alternative:** Store with `@` — rejected; awkward as keyPath and query params.

### 3. Rename `authorIds` → `authorAliases`
- **Choice:** `string[]` of the same handle strings as `AuthorReview.alias`; multiEntry index renamed accordingly.
- **Why:** Same clarity as PK rename; `authors` was rejected as sounding like objects.
- **Alternative:** Keep field name `authorIds` with new meaning — rejected.

### 4. Scrape: `/@` required; UC ignored for identity
- **Choice:** `authorFromDom` (or successor) succeeds on name + `/@…` href; `/channel/UC…` alone does not satisfy author identity. Stop calling `ytInitialData` author helpers from surface scrapes; leave util file unused.
- **Why:** Aligns with real DOM snapshots; removes brittle fallbacks.
- **Alternative:** Prefer alias, fall back to UC as key — rejected; reintroduces dual identity.

### 5. `AuthorInput` shape
- **Choice:** `{ alias: string; name: string }` (no `id`, no optional alias).
- **Why:** Matches storage; scrape cannot invent keys.

### 6. Overview navigation
- **Choice:** Author overview query param becomes `alias` (replace `authorId`). SW “open overview” messages pass alias. Profile links continue to use `https://www.youtube.com/@{alias}`.
- **Why:** Consistent with PK; avoids lying query names.

### 7. Same DB version / wipe (no data migration)
- **Choice:** Keep `DB_CONFIG.version` unchanged; redefine store keyPath/index names in config only. **No data migration** — no upgrade handler, no dual-read of the old UC schema, no UC→alias remap. Operator drops/wipes `rankerDb` manually; IndexedDB recreates empty stores from the current config.
- **Why:** Manual wipe is enough; a version bump adds no value when the DB is always recreated from scratch.
- **Alternative:** Bump version so a forgotten wipe fails closed — rejected; operator wipe is the contract.

### 8. Multi-author collabs
- **Choice:** Collect every distinct `/@…` from watch owner/co-author chrome in DOM; if none, skip inject (same author-required rule).
- **Why:** Spec forbids `ytInitialData` for authors; DOM handles are the contract.

## Risks / Trade-offs

- [Handle rename splits authors] → Accepted; merge later if systematic.
- [Rare DOM without `/@`] → Skip inject; same class of failure as today but rarer per snapshots.
- [Forgotten wipe after upgrade] → Old UC-shaped objects may linger under the same version; operator must wipe before use.
- [Fixtures still UC-only] → Update search/sidebar/channel fixtures to `/@…` or tests fail — explicit task.
- [Collab DOM without per-author `/@`] → May under-count co-authors vs old `ytInitialData` path; verify against multi-author fixtures/snapshots during apply.

## Rollout (manual wipe only)

Assumptions (operator-owned; not agent tasks):

1. Ship code with new schema (same DB version, no migration/upgrade handler).
2. Operator deletes/wipes `rankerDb` (prefer wipe without reinstall per project ops); stores recreate empty from config.
3. Reload extension; rate afresh under alias keys.
4. Rollback: revert change + wipe again if mixed schema debris; no forward/back data remap.

## Open Questions

None deferred that affect specs or task breakdown.
