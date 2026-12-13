# Design

## Context

See proposal.md — Why (**YRC-42**). Today `watchMainAuthors` tries, in order: `ytd-video-owner-renderer.data`, script-tag watch `ytInitialData` owner, then DOM owner link + `pageChannelId()`. After home → watch SPA, (2) is still home-shaped and (3) is often `/@…` only with no meta channel id, so scrape returns null while title/`v=`/`#player-container ytd-player` are fine (sidebar can still inject). Author `UC…` still appears on the same page (e.g. description channel links). No storage shape change.

## Goals / Non-Goals

**Goals:**
- Resolve a stable author for watch-main after home → watch soft nav by extending existing scrape fallbacks
- Cover the failure mode with a trimmed fixture + scrape/inject tests

**Non-Goals:**
- Rewriting the `setInterval` poller or adopting `yt-navigate-*` as the primary driver
- Fixing stale/wrong widget on watch → watch (YRC-17 / other YRC-41 slices)
- Coupling watch-main to home-card index helpers as the primary fix
- IndexedDB / SW / overview changes

## Decisions

1. **Extend `watchMainAuthors` only (keep inject gate unchanged)**  
   Once authors resolve, existing `injectWatchMain` + `injectRatings` are sufficient. Prefer scrape fix over navigation-event plumbing for this subtask.

2. **Fallback order after current paths fail**  
   - Prefer `browseIdFromElementData` / nearby polymer data on the owner node when present (same family as other surfaces).  
   - Else resolve a `UC…` from watch-primary-scoped DOM (e.g. `#primary-inner` description / channel links under the watch metadata area), not “first `/channel/UC` on `document`” (sidebar/home leftovers after SPA).  
   - Combine with owner display name + `/@` alias via existing `authorFromDom` / alias helpers.  
   **Alternative considered:** reuse home `ytInitialData` card lookup by `v=` — works when the home card is still indexed, but is brittle if home payload was GC’d or the video was never on home; keep as optional last resort only if primary-scoped DOM is insufficient in practice.

3. **Fixture shape**  
   Add a watch-main scenario fixture (not replacing happy-path) that models: handle-only owner, non-watch or mismatched script blob, and a primary-scoped `/channel/UC…` link + title/`#primary-inner`/`ytd-player` enough for inject. Load via existing `loadFixture('watch-main', '<scenario>')`.

4. **No migration**  
   Author key strategy unchanged (`UC…`).

## Risks / Trade-offs

- **[Risk] Wrong channel id from unrelated `/channel/UC` on the page** → Mitigation: scope fallbacks to owner/primary watch chrome; never whole-document first match.
- **[Risk] YouTube moves channel id only into polymer `.data` again** → Mitigation: keep existing `.data` / `ytInitialData` paths first; fixture documents the SPA DOM fallback.
- **[Trade-off] Trimmed fixture ≠ full SPA tree** → Acceptable; matches project fixture style; manual verify home → watch on live YouTube.
