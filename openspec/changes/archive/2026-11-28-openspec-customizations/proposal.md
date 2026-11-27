# Proposal

## Why

OpenSpec defaults give agents no project-specific guardrails. Upcoming YRC work is mostly fragile YouTube injection/SPA surfaces plus careful storage/Vue changes; past bugs came from invented APIs, dirty video URLs, and privileged ops outside the service worker. Customizing OpenSpec now (and dropping unused Copilot instructions) makes later propose/apply cheaper and safer.

## What Changes

- Fill `openspec/config.yaml` with a short, agent-oriented `context:` focused on non-obvious constraints and high-cost mistakes (IndexedDB/reinstall, layering via `serviceWorkerClient`, URL sanitization, read-only non-watch injects, YRC tracking, no whole-app baseline specs).
- Add light `rules` for `proposal`, `design`, and `tasks` tuned to this backlog (name YRC key; name affected layer; extend existing injection/SW patterns; small tasks with UI verification when injection changes).
- Leave default `spec-driven` schema and package templates unchanged.
- Delete `.github/copilot-instructions.md` (Copilot unused). Do not migrate Vue style notes into OpenSpec `context:` (already visible in source).
- No product/runtime behavior of the extension changes.

## Capabilities

### New Capabilities

- None — `skip_specs: true` (tooling/docs only; no product requirement changes).

### Modified Capabilities

- None.

## Impact

- `openspec/config.yaml` — primary edit.
- `.github/copilot-instructions.md` — remove.
- Future OpenSpec propose/apply/archive — constrained by the new context/rules.
- No impact on extension code, IndexedDB schema, manifests, or user-facing features.
