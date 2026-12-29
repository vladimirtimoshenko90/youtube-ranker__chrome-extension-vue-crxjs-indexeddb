---
applyTo: "**"
---

# Prettier after edit

When editing files covered by this project's Prettier setup (`src/`, `tests/`, root `*.ts` / `package.json` / `tsconfig.json` / `.prettierrc`, `.vscode/`), run project Prettier on those edited paths before finishing:

```bash
npx prettier --write <path> [<path> ...]
```

Use the project binary (`npx prettier` / `./node_modules/prettier`), not a global or editor-bundled Prettier. Do not skip this for "small" edits. Skip only paths listed in `.prettierignore` (e.g. `openspec/`).
