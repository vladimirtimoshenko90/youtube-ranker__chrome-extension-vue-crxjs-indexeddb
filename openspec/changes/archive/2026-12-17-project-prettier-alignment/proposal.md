# Proposal

## Why

Cursor-written code and manual Ctrl+S formatting diverge (mainly indent), so saves create noise-only git diffs. We need a lightweight shared Prettier path so agent output and editor format-on-save stay in sync.

## What Changes

- Add only `prettier` as a `devDependency` (no extra formatters/linters/hooks).
- Keep style in `.prettierrc`, aligned with existing VS Code Prettier options; set `useTabs: true` for TS/JS/Vue so indent matches this repo and typical agent output; keep the JSON/JSONC override on spaces (`useTabs: false`, `tabWidth: 2`) so JSON is not tab-indented.
- Add a small `.prettierignore` and `format` / `format:check` npm scripts.
- Slim `.vscode/settings.json`: keep format-on-save + Prettier as default formatter; set `prettier.prettierPath` to `./node_modules/prettier` so Ctrl+S uses the same binary as npm scripts; drop duplicated `prettier.*` style keys so they cannot drift from `.prettierrc`; ensure TypeScript is covered.
- Add one `www-` Cursor rule: after editing covered files, run project Prettier on those paths.
- Last: run Prettier across the solution once so everything matches.

## Capabilities

### New Capabilities

- None (tooling only; `skip_specs: true`).

### Modified Capabilities

- None.

## Impact

- **Layers**: tooling (primary); one format pass may touch sources under content-scripts, service-worker, pages, infrastructure, tests.
- **Dependencies**: `prettier` only.
- **Out of scope**: ESLint, husky, lint-staged, CI gates, other formatters, product/runtime/IndexedDB changes.
