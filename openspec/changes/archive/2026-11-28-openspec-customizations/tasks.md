# Tasks

## 1. OpenSpec config

- [x] 1.1 Update `openspec/config.yaml` with the `context:` block from design.md Decision 1 (local-only IndexedDB + refresh-don't-reinstall; layering via `serviceWorkerClient`; URL sanitization; read-only non-watch; DOM/handler extension; `authorUrl` key caution; YRC + grow-specs-via-archive; no invented APIs/state libs) and verify YAML parses / `openspec doctor` reports root OK
- [x] 1.2 Add `rules` for `proposal`, `design`, and `tasks` per design.md Decision 2 and verify those keys exist under `rules:` in `openspec/config.yaml`

## 2. Remove obsolete Copilot config

- [x] 2.1 Delete `.github/copilot-instructions.md` (and remove empty `.github/` if nothing else remains) and verify the file is gone from the working tree

## Workflow follow-up

- Archive this change after review (tooling-only; no product spec sync expected).
- Then pick the first YRC product ticket and run propose for that work.
