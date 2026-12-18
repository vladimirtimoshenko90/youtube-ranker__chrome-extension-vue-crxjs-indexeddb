# Tasks

**YRC-47** — visible failure mark when rating inject cannot scrape.

Each `##` section is one sequential git commit: a semantically related slice. Keep existing `npm test` green after every section. Do not add new tests for this feature.

## 1. Scrape failure model + typed scrapes

- [x] 1.1 Add typed failure reasons (`missing-video-id` | `missing-video-title` | `missing-author`) and a success|failure scrape result type; teach shared video-link scraping to distinguish missing id vs missing title
- [x] 1.2 Convert all five surface scrapes (home, search, channel, watch-sidebar, watch-main) to that result shape with first-failure reasons (watch-sidebar never emits `missing-author`); unwrap in inject handlers as failure → silent return for now so behavior stays unchanged
- [x] 1.3 Only if the new scrape signature breaks existing happy-path scrape helpers/tests, adjust them mechanically to read the success branch (no new cases, no inject-test edits unless they fail to compile); verify `npm test` passes

## 2. Inject-failure alert UI

- [x] 2.1 Add the compact bright-red top-right alert UI (warning triangle + short on-screen reason) mapped from typed reasons, plus `injectFailureAlert` / remove-unmount helpers using a marker class distinct from `.rating-root`; verify the module typechecks

## 3. Wire surface inject handlers

- [x] 3.1 Update all five surface inject handlers: skip only on ratings `.rating-root`; on scrape failure mount/refresh the alert; on later/current success remove the alert then `injectRatings` (alert → ratings upgrade); verify `npm test` still passes without adding or rewriting tests for this feature
