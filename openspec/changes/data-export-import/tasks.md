# Tasks

Each `##` section below is a separate git commit. Sections 2 and 3 are the export/import handling only (storage + message action + client, no UI); section 4 is the toolbar UI adjustment for the YRC-56 sub-ticket scope.

## 1. Derived author lastUpdated

- [x] 1.1 Change `recomputeAuthorStats` to derive `lastUpdated` as the newest linked VideoReview `lastUpdated` and to write the fully recomputed author record unconditionally (no changed-field detection); verify `npm run build` type-checks and `npm test` stays green
- [x] 1.2 Stop `protectiveUpsertAuthor` from stamping `lastUpdated` on creation and name refresh (recompute owns the field); verify `npm run build` and `npm test` stay green

## 2. Export handling

- [x] 2.1 Implement `AuthorReviewsStorage.exportAll()` returning the envelope `{ formatVersion: 1, dbVersion, exportedAt, stores }` with both stores' records read verbatim in one readonly transaction; verify `npm run build` passes
- [x] 2.2 Add the `exportData` action to `STORAGE_MESSAGE_ACTIONS` in `registerStorageMessageHandlers.ts` and a matching `serviceWorkerClient.exportData()` resolving the envelope; verify `npm run build` passes

## 3. Import handling

- [ ] 3.1 Implement `AuthorReviewsStorage.importData(payload)` envelope validation (unknown `formatVersion`, `dbVersion` newer than `DB_CONFIG.version`) throwing a descriptive error before any write; verify `npm run build` passes
- [ ] 3.2 Implement the merge inside one readwrite transaction: per-record shape validation (malformed counts as skipped), orphan resolution (alias in neither local store nor file author data → skip + count orphaned), lastUpdated-wins upsert storing the file record verbatim, missing-author creation from file names, dropped-alias cleanup removing an emptied author, and stat recompute for every affected alias; verify `npm run build` passes
- [ ] 3.3 Add the `importData` action to `STORAGE_MESSAGE_ACTIONS` and a matching `serviceWorkerClient.importData(payload)` returning the `{ added, updated, skipped, orphaned }` summary and mapping envelope-refusal errors; verify `npm run build` passes

## 4. Overview toolbar UI

- [ ] 4.1 Add the Export control to the reserved `.overview__toolbar` in `OverviewPage.vue`: build the JSON `Blob` from `swClient.exportData()` and trigger a download named `youtube-ranker__yyyy-MM-dd.json` from the current date with no confirmation; extend `tests/pages/_stubs/chrome.stub.ts` with `exportData` and verify with a page test that activation resolves the envelope through the stub and triggers a download-named anchor click (stub `URL.createObjectURL`)
- [ ] 4.2 Wire import in the toolbar: hidden file input, parse errors shown and declined `confirm()` performing no import (wording states existing reviews are not deleted), confirmed files calling `swClient.importData` with the toolbar showing the added/updated/skipped/orphaned summary or the validation error, and the author list refreshed via `swClient.listAuthors()` after a completed import; extend the chrome stub with `importData` and verify each branch with page tests (declined confirm sends no import message, summary line shown, validation error shown, imported author appears in the list)
- [ ] 4.3 Run the full suite and `npx prettier --write` over every file touched by this change; verify `npm test` and `npm run format:check` are green
