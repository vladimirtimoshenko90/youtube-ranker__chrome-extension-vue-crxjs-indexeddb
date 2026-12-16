# Tasks

## 1. Lightweight Prettier setup

- [x] 1.1 Add only `prettier` as a `devDependency` and verify `npx prettier --version` works from the project root
- [x] 1.2 Set `useTabs: true` in `.prettierrc` (keep existing printWidth/tabWidth/quotes/trailingComma/Vue options); in the JSON/JSONC override set `useTabs: false` and `tabWidth: 2`; add `.prettierignore` for `node_modules`, `dist`, `release`, `openspec/`; verify ignore via a sample `npx prettier --check` path
- [x] 1.3 Add `format` and `format:check` scripts covering `src`, `tests`, and root Prettier-supported configs; verify both scripts run

## 2. Editor and agent (thin)

- [x] 2.1 Slim `.vscode/settings.json`: keep format-on-save + Prettier defaultFormatter for JS/TS/Vue/JSON(/JSONC/HTML); set `prettier.prettierPath` to `./node_modules/prettier`; remove duplicated `prettier.*` style keys; verify TypeScript has a formatter entry
- [x] 2.2 Add `.cursor/rules/www-prettier-after-edit.mdc` requiring agents to run project Prettier on edited covered files before finishing; verify the file exists

## 3. Solution-wide format (last)

- [x] 3.1 After setup: run `npm run format` across the solution, then verify `npm run format:check` passes and `npm test` stays green
