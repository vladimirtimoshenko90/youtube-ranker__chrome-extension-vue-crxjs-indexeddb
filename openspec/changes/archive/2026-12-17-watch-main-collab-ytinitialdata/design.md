# Design

## Context

See proposal.md — Why. Today `scrapeWatchMain` only reads owner DOM `/@…`; collab chrome on live YouTube has none. Dead helpers in `ytInitialData.util.ts` already know the owner `showDialogCommand` → `listViewModel.listItems` shape (alias via `aliasFromText(subtitle)` when `canonicalBaseUrl` is `/channel/UC…`). `injectWatchMain` already mounts only when scrape returns non-null data (authors required). The multi-author fixture currently invents DOM `/@` anchors; `loadFixture` comments claim fixtures are DOM-only.

## Goals / Non-Goals

**Goals:**

- Make the multi-author fixture honest so false-green coverage cannot return.
- Restore collab watch-main scrape by classifying single vs multi owner chrome, then reading the matching source.
- Keep inject author-gated on watch-main (empty authors → no widget).
- Land work in small, reviewable commit slices (fixture honesty → scrape fix → green tests).

**Non-Goals:**

- Author-less watch-main inject; storage changes; home/search/channel `ytInitialData` authors.
- Perfect SPA soft-nav recovery when script data is not watch-shaped (empty authors → no inject is acceptable).
- Trying DOM `/@` scrape on collab-shaped owner chrome (multi path does not fall back to DOM).

## Decisions

1. **Fail-first fixture, then scrape**  
   Rewrite `tests/content-scripts/_fixtures/watch-main/multi-author.html` to match live collab owner chrome (hidden `ytd-channel-name`, attributed `role="button"` label, **zero** owner `a[href*="/@"]`). Keep player `#player-container ytd-player` and title/`v=` as today. Until scrape lands, multi-author scrape/inject tests MUST fail.  
   *Alternative considered:* Fix scrape and fixture in one commit — rejected because it re-hides the DOM/fixture gap.

2. **Classify single vs multi, then choose the author source (watch-main only)**  
   Watch-main author scrape MUST branch on owner chrome shape before reading aliases:

   ```
   owner chrome collab-shaped?  (classic ytd-channel-name missing or [hidden])
        |
        +-- YES (multi) --> ytInitialData collab listItems only
        |                      (no owner DOM /@ scrape)
        |                      empty --> authors=[] --> scrape null --> no inject
        |
        +-- NO  (single) --> owner DOM /@… only
                               (ignore ytInitialData for authors)
                               empty --> authors=[] --> scrape null --> no inject
   ```

   Collab shape signal matches live YouTube: hidden/absent `ytd-channel-name` (attributed combined label / avatar stack may also be present; they are corroboration, not required beyond the channel-name gate already used today).  
   *Alternative considered:* “Always try DOM `/@`, fall back to `ytInitialData` on empty” — rejected; caller wants an explicit single/multi schedule so multi never depends on a DOM miss.  
   Prefer re-exporting / lightly hardening `parseYtInitialDataScript` + `watchAuthorsFromYtInitialData` from `ytInitialData.util.ts` over a new parallel parser. Do **not** re-export `homeAuthorsFromYtInitialData` for inject surfaces.

3. **Prefer the richest collab listItems**  
   Live pages can expose more than one `videoOwnerRenderer`-shaped node under watch contents; a naive “return first non-empty” can yield only the primary author. When walking contents, choose the owner renderer whose collab `listItems` yield the **largest** distinct alias set (at least prefer length ≥ 2 over a singleton). Still never use `UC…` as alias.

4. **Fixture JSON is minimal watch-shaped**  
   Embed a small `ytInitialData` script in the multi-author fixture: `currentVideoEndpoint.watchEndpoint.videoId` matching the fixture `v=`, plus `twoColumnWatchNextResults` → owner `videoOwnerRenderer` with dialog `listItems` for two authors (keep expected aliases `NationalGeographic` / `NatGeoAnimals` so scrape assertions stay stable). No full page dump.

5. **Inject path unchanged**  
   No special inject flag: once scrape returns authors, existing `injectWatchMain` mounts. No author-less carve-out on this surface.

6. **Commit slices (apply cadence)**  
   See tasks.md `##` sections. Mid-apply after the fixture-only commit, multi-author tests are expected red; do not stop the change there — the scrape commit must follow before the change is considered applied.

## Risks / Trade-offs

- **[Risk] Soft-nav leaves non-watch `ytInitialData` on a collab page** → Mitigation: multi path stays JSON-only; empty authors → no inject (accepted). Single-author path still uses DOM only.
- **[Risk] YouTube changes dialog JSON shape** → Mitigation: lock path with fixture + scrape/inject tests; isolate parsing in `ytInitialData.util`.
- **[Risk] Known-red commit between fixture and scrape** → Mitigation: tasks mark that boundary; land scrape in the next commit before treating apply as done.
- **[Trade-off] Partial collab list (one of N)** → Accept whatever distinct aliases the chosen listItems yield; do not block inject waiting for a “complete” set beyond “at least one alias” for mount (multi-author tests still require ≥2 on the collab fixture).

## Migration Plan

- No IndexedDB / schema migration.
- Extension refresh only (no reinstall).

## Open Questions

- None for this change. (Partial vs full collab set for *live* under-count is accepted per Decision 3 + Risks.)
