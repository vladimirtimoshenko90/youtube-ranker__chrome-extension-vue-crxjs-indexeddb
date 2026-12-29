# Design

## Context

See proposal.md for motivation (YRC-56, subtask of YRC-14). Today `AuthorReviewsStorage` (`src/infrastructure/storage/authorReviews.storage.ts`) is the only IndexedDB writer; pages reach it only through `serviceWorkerClient` (`src/infrastructure/serviceWorkerClient.ts`) and the storage message handlers (`src/service-worker/storage-messages/registerStorageMessageHandlers.ts`). `OverviewPage.vue` has a reserved, currently empty `.overview__toolbar`. `DB_CONFIG` (`src/infrastructure/storage/db/dbConfig.ts`) holds the schema version (1) and store definitions. There is no bulk read of the video store and no export/import code anywhere. No storage-layer tests exist today; page tests stub `chrome.runtime.sendMessage` via `tests/pages/_stubs/chrome.stub.ts`, and `vitest.config.ts` includes only `tests/content-scripts` and `tests/pages`.

## Goals / Non-Goals

**Goals:**

- One-file raw backup of both stores with a versioned envelope, and a merge import with lastUpdated-wins, verbatim record storage, and derived author stats.
- Import that is safe, idempotent, and fully transactional — a failed or refused import leaves the database untouched.
- Fit the existing layering: storage logic in `AuthorReviewsStorage`, new message actions, UI in the overview toolbar.

**Non-Goals:** per-author or partial exports; migrating files from future schema versions; replace/wipe imports; per-record conflict prompting; any content-script involvement.

## Decisions

### D1: Envelope shape — one database version for the raw snapshot
`{ dbVersion: <DB_CONFIG.version>, exportedAt: <epoch ms>, stores: { authorReviews: [...], videoReviews: [...] } }` with every record serialized verbatim. `dbVersion` is the sole version for both the stored-record schema and backup representation; any incompatible change to either must increment `DB_CONFIG.version`. The envelope structure otherwise stays stable. Iterating `DB_CONFIG` stores generically means a future review store is exported with the database version. Alternative: separate envelope and database version fields — rejected because the backup is a raw database snapshot and the two versions currently describe the same data contract; keeping them separate would add synchronization without a current independent format.

### D2: Export path — bulk read in storage, download assembled in the page
New `AuthorReviewsStorage.exportAll()` reads both stores in one `readonly` transaction and returns the envelope object. New `exportData` message action + `serviceWorkerClient.exportData()` return it to the overview page, which stringifies, builds a `Blob`, and triggers an `<a download>` click with the `youtube-ranker__yyyy-MM-dd.json` name. Alternative: `chrome.downloads` in the service worker — rejected: needs a new permission for zero benefit; the page (an extension page) can download fine.

### D3: Import path — page parses and confirms, storage merges in one transaction
The page owns file handling: hidden `<input type="file" accept="application/json">`, `file.text()`, `JSON.parse` (parse failure → toolbar error, nothing sent). After a `confirm()` whose wording states existing reviews are not deleted, the parsed object goes through `serviceWorkerClient.importData(payload)` / `importData` action to a new `AuthorReviewsStorage.importData(payload)`, which returns a summary `{ added, updated, skipped, orphaned }`. Envelope validation (missing or invalid `dbVersion`, or `dbVersion` newer than `DB_CONFIG.version`) happens in `importData` **before** any write, throwing a descriptive error the handler maps to an error response; a refused file writes nothing. The merge itself runs in a single `readwrite` transaction over both stores, so a mid-import failure aborts atomically.

### D4: Merge algorithm — videos drive everything, authors are derived
Inside the one transaction, per file video (record-shape-invalid entries count as skipped):

1. Resolve orphans first: every `authorAliases` entry must exist locally or in the file's `authorReviews` (the name source). Unresolvable → skip the video, count as orphaned.
2. `get(id)`: missing → put verbatim (count added); file `lastUpdated` newer → put verbatim (count updated); otherwise skip. Verbatim means the stored record is the file record byte-for-byte, `lastUpdated` included — no `Date.now()` re-stamping.
3. Track affected aliases: aliases of written videos, plus aliases dropped by an overwrite (mirror `upsertVideoReview`'s dropped-alias handling). Create missing authors from the file's name data; never touch an existing author's name; never read file author stats.
4. For every affected alias: recompute stats; an author whose linked set became empty is removed (existing cleanup invariant: listed authors always have at least one linked video).

Alternatives: reusing `upsertVideoReview` per video — rejected: it stamps `lastUpdated: Date.now()` (breaks verbatim + idempotency) and would run N transactions; importing author records then patching stats — rejected: file stats describe the export-time DB, not the merge result.

### D5: Derived author `lastUpdated` — max of linked videos, unconditional recompute write
`recomputeAuthorStats` extracts the author and its linked videos and writes the fully recomputed record every time: `lastUpdated` is the newest `lastUpdated` among the linked videos instead of `Date.now()`, with no changed-field detection — a same-value re-run just rewrites identical data. Import idempotency does not rest on this: the merge only recomputes aliases of written videos, and a no-op re-import writes none (spec'd in the `data-portability` delta). `protectiveUpsertAuthor` stops stamping `lastUpdated` at creation and on name refresh — recompute owns the field from the start; creation stores a `lastUpdated: -1` placeholder ("unset": no real save time is ever negative) that the immediately following recompute overwrites. Visible change (spec'd in the `multi-author-ratings` delta): deleting a video repositions its author by newest remaining video instead of jumping it to the top of the overview list. Alternatives: keeping `Date.now()` — rejected: import re-runs would reshuffle author ordering; write-only-on-change — rejected: comparison bookkeeping for no observable benefit.

### D6: Import summary is the only new UI surface
Toolbar shows the summary line (added / updated / skipped / orphaned counts) after import and error text on refusal. Confirmation uses the existing `confirm()` pattern already used for deletes. No new components beyond what the toolbar needs.

### D7: Testing approach — no storage-layer unit tests
The project has no storage-layer test suite today, and this change deliberately does not introduce one (no `fake-indexeddb`, no new test tree). Coverage is therefore: page tests via the existing chrome message stub for the full wiring (client methods, handler actions, toolbar UI, summary/error display, list refresh), and `npm run build` (`vue-tsc`) for storage-code correctness. The merge algorithm is kept small, single-purpose, and free of UI concerns so it can be unit-tested later without rework once the project adopts storage tests.

## Risks / Trade-offs

- [Message size] `chrome.runtime.sendMessage` payload limits could truncate a huge export. → Personal rating DBs are tiny (hundreds of records); revisit only if that changes.
- [Hand-edited files] A malformed record could carry bad field types into the store. → Per-record shape validation (id/`lastUpdated`/`authorAliases` well-formed) skips such entries and counts them as skipped; envelope validation refuses broken files outright.
- [No automated storage coverage] The merge algorithm has no unit tests (project decision: no storage test suite yet). → Keep the merge small and single-purpose; page tests cover the wiring and observable outcomes end-to-end through the message stub; storage tests can be added later without rework.
- [Behavior change] Author ordering after deleting a video changes (no longer jumps to top). → Intentional, spec'd in the `multi-author-ratings` delta; call out in the change summary.
- [Shared version contract] The backup representation and stored-record schema share `DB_CONFIG.version`. → Increment the database version whenever either contract changes; this keeps imports from interpreting incompatible snapshots.
- [Zero-video authors] An overwrite that drops an alias can empty an author, which import then removes. → Mirrors existing delete/cleanup behavior; covered by a spec scenario.

## Migration Plan

No IndexedDB schema change (stores, keys, indexes untouched) — no migration, no bump of `DB_CONFIG.version`. Rollback is reverting the code; data written by an import is ordinary review data. The derived-`lastUpdated` change rewrites author records lazily on the next write/recompute, not in a sweep.

## Open Questions

None blocking. The confirmation dialog wording and summary line styling can be tuned during implementation without affecting specs or tasks.
