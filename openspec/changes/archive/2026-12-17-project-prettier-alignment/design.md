# Design

## Context

See proposal.md — Why. Already present: `.prettierrc` and `.vscode/settings.json` Prettier options (`printWidth` 120, `tabWidth` 4, single quotes, no trailing commas, Vue script/style indent). Missing: project `prettier` package, `.prettierignore`, npm scripts, agent post-edit step. Sources are mostly tabs; Prettier without `useTabs` was rewriting to spaces on save.

## Goals / Non-Goals

**Goals:**

- Lightweight: one package, existing config files, one Cursor rule, two npm scripts.
- Agent persist path == human Ctrl+S path (same Prettier + same `.prettierrc`).
- Minimal churn: prefer tabs to match the repo and agent defaults.

**Non-Goals:**

- ESLint, commit hooks, CI pipelines, EditorConfig-as-a-second-system.
- Hand-teaching indent rules without running Prettier.

## Decisions

1. **Only add `prettier` as a `devDependency`**  
   Editor extension stays; the package gives agents/`npm run format` the same binary. No other formatting libraries.

2. **`.prettierrc` owns style; add `useTabs: true` (with JSON still on spaces)**  
   Reuse current options from `.prettierrc` / VS Code. Root `useTabs: true` keeps sync with existing TS/JS/Vue sources and Cursor output; a full format pass then mostly fixes wraps/edge cases instead of rewriting every indent. The existing JSON/JSONC override must set **`useTabs: false`** plus `tabWidth: 2` so JSON stays space-indented (matches current VS Code JSON blocks and avoids accidental tab-indent of JSON when root `useTabs` is true).  
   *Rejected:* keep spaces globally — forces a large tabs→spaces rewrite for no user preference gain.  
   *Rejected:* leave JSON override as `tabWidth: 2` only — Prettier would still inherit root tabs for JSON.

3. **VS Code settings stay thin**  
   Keep `editor.formatOnSave` and language `defaultFormatter: esbenp.prettier-vscode` (add TypeScript if missing). Set `prettier.prettierPath` to `./node_modules/prettier` so format-on-save uses the project package, not a different extension-bundled Prettier. Remove mirrored `prettier.printWidth` / `tabWidth` / etc. so `.prettierrc` cannot diverge. Do not add new extensions beyond Prettier already in use.

4. **`.prettierignore`**  
   `node_modules`, `dist`, `release`, `openspec/` — enough to avoid junk and planning-doc churn.

5. **Scripts**  
   - `format` → `prettier --write` on agreed globs (`src`, `tests`, root configs Prettier should own).  
   - `format:check` → same with `--check`.

6. **One Cursor rule (`www-prettier-after-edit`)**  
   After editing Prettier-covered files, run project Prettier on those paths before finishing. That is the sync mechanism—not a long style essay.

7. **Solution-wide format is the last task**  
   Only after setup: `npm run format`, then `format:check` + `npm test`.

## Risks / Trade-offs

- **[Risk] Agents skip the rule** → Mitigation: keep the rule short and mandatory; optional later `format:check` habit (hooks still out of scope).  
- **[Risk] First format still touches many files** → Mitigation: `useTabs: true` limits indent churn; isolate as final task.  
- **[Trade-off] No pre-commit hook** → Keeps the setup light; sync relies on format-on-save + agent Prettier runs.

## Migration Plan

1. Wire package, ignore, scripts, `.prettierrc` (`useTabs`), VS Code, Cursor rule.  
2. Format the whole solution last.  
3. Rollback: revert those commits; no data migration.

## Open Questions

- None.
