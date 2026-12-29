# Copilot instructions — YouTube Ranker (Chrome MV3 extension)

Conventions below are mandatory for every change you make in this repository. Per-rule mirrors live in `.github/instructions/*.instructions.md`. Reusable `www-*` command skills live in `.github/skills/` (invoke as `/www-<name>` in chat) — when asked to commit, soft-reset, or manage worktrees, follow the matching `www-*` skill instead of improvising.

## Project shape

- Personal Chrome MV3 YouTube Ranker. Ratings are local-only IndexedDB; no backend, no sync.
- Layers: content-scripts (YouTube DOM inject) | service-worker (IndexedDB + privileged chrome.*, including opening overview pages) | pages (overview UIs) | infrastructure (shared Vue + serviceWorkerClient).
- Content scripts and pages MUST use serviceWorkerClient for storage and navigation — never open IndexedDB or use privileged chrome APIs from those contexts.
- Non-watch injection contexts are read-only; editable rating UI is watch-main only.
- Persist and compare video URLs only after sanitizing (strip non-essential query params; keep `v=`).
- Never reinstall the unpacked extension to apply updates — refresh the existing load; reinstalling changes the extension ID and wipes IndexedDB.
- YouTube DOM and selectors change often; extend the existing per-surface handlers and injectRatings patterns rather than one-off DOM hacks.

## Planning: OpenSpec, not ad-hoc edits

- Product changes go through OpenSpec. Read `openspec/config.yaml` `context` first — it carries project constraints that bind you.
- Before writing any change artifact, run `openspec instructions <artifact> --change "<name>" --json` and follow the returned template, instruction, and rules. They are constraints, not suggestions.
- Change folder names: purpose kebab-case only. Jira project YRC drives issue tracking; when a YRC issue drives the work, its key must appear in the proposal body.
- Do not edit `openspec/specs/` directly; main specs grow via archived changes.
- Tasks in `tasks.md` are agent-doable work only (code, fixtures, automated tests) — never manual checks, and never commit/staging steps as task items.

## Commits

- Subject shape: `[YRC-N: ]<area>: <what was done>`. Area vocabulary: home, search, watch, watch-sidebar, channel, content-scripts, service-worker, storage, overview, author-overview, shared-ui, infrastructure, tooling, build. Never start a subject with `openspec`.
- Plan commits land right after propose and carry a trailing `(plan)`; archive commits are separate and carry `(archive)`. Never use `(apply)` or `(partial)`.
- Commit boundaries: when `tasks.md` is divided into `##` sections, each section is one separate commit, landed in order. Verification-only work (for example "run npm test") never gets its own commit — fold it into the last implementation commit. Never add "commit this" checkboxes.
- Keep commits coherent: one commit per boundary section, nothing mixed across sections.

## Tests

- A bug fix for behavior under test requires adding or adjusting a covering test; the full `npm test` suite must be green before you finish.
- When fixing a scrape or inject bug, add a fixture test for that case in the matching scrape or inject set under `tests/content-scripts/`.
