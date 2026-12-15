---
description: Commit pending work with this project's cadence and naming
---

# www-git-commit

Commit pending work with this project's cadence and naming. Invoked via `/www-git-commit` (or an explicit ask to commit pending OpenSpec/project changes).

## Safety (always)

- Never stage secrets (`.env`, credentials, private keys).
- Never use `--no-verify` / skip hooks.
- On Windows PowerShell use: `git commit -m @'...message...'@` (no bash HEREDOC).
- If the tree is **mixed** or ambiguous (unrelated junk + OpenSpec change), **ask** before staging/committing.
- **Never `git push`** or otherwise publish to a remote — **refuse even if the user asks**. Pushing is solely the user's responsibility (see project rule `www-no-git-push`).

## Naming (subject ≤100 chars)

**Shape:** `[YRC-N: ]<area>: <what was done>[ (plan|archive)]`

1. **`YRC-N:`** first when a Jira ticket exists (omit when none).
2. **`<area>:`** — one vocabulary label below (where the change lives).
3. **`<what was done>`** — brief natural language (what/why), not the OpenSpec change-folder kebab name.
4. Trailing **`(plan)`** or **`(archive)`** only for plan-only or archive-only commits.
5. **Do not** use `(apply)` or `(partial)` on implementation commits.
6. Never start the subject with `openspec`.

If a commit spans multiple areas, pick the **primary** area (largest or most user-facing slice). Split the commit when areas are unrelated.

### Area vocabulary (source of truth)

Prefer these labels over inventing new ones. Surface areas match `RatingsInjectContext` (`watch` = code `watch-main`).

| Area | Use for |
|------|---------|
| `home` | YouTube home feed rating injection |
| `search` | YouTube search results injection |
| `watch` | Watch page main player rating UI (`watch-main` in code) |
| `watch-sidebar` | Watch page sidebar / related injection |
| `channel` | Channel page (incl. channel search) injection |
| `content-scripts` | Shared inject plumbing (`injectRatings`, polling in `main.ts`) not one surface |
| `service-worker` | SW, message/broadcast handlers, opening overview pages |
| `storage` | IndexedDB / entities under `infrastructure/storage` (+ SW storage handlers when storage-shaped) |
| `overview` | All-authors dashboard (`pages/overview`) |
| `author-overview` | Per-author page (`pages/author-overview`) |
| `shared-ui` | Reusable Vue UI (`infrastructure/components`, `pages/__shared`) |
| `infrastructure` | Cross-cutting client/utils (`serviceWorkerClient`, hooks, url/date utils) — not storage/UI |
| `tooling` | OpenSpec, rules/skills/commands, git conventions |
| `build` | Vite, CRXJS manifest, packaging, logos/assets wiring |

### Examples

| Kind | Example |
|------|---------|
| Plan | `YRC-29: watch: plan fix for ratings not reloading on navigation (plan)` |
| Implementation | `YRC-29: watch: reinject ratings when navigating between videos` |
| Partial implementation | `YRC-29: content-scripts: add SPA navigation hook for watch` |
| Apply + archive | `YRC-29: watch: reinject ratings on navigation and archive change` |
| Archive-only | `YRC-30: tooling: sync playlist ratings specs into main (archive)` |
| Tooling plan | `tooling: document commit cadence and www-git-commit command (plan)` |
| Tooling implementation | `tooling: add commit cadence config and www-git-commit command` |
| Storage | `YRC-13: storage: prefer video and author ids over raw urls` |
| Overview | `YRC-14: overview: add export and import of ratings` |

## Cadence (reminder)

Flexible — do not force a fixed commit count per change:

- **Plan:** commit after propose, before apply (`(plan)`).
- **Apply:** one commit for the whole apply, or several coherent slices — both OK.
- **Archive:** fold into the last apply commit, **or** commit separately later (`(archive)`). Neither is required.
- If apply is done and archive is still open and the user has not said how to bundle, **ask** (apply-only vs apply+archive vs archive later).

## Procedure

1. Run `git status`, `git diff`, `git diff --staged`, `git log -15 --oneline`. Inspect `openspec/changes/` (active) and recent `openspec/changes/archive/` if relevant.
2. Classify: `plan` | `apply` | `apply-partial` | `archive` | `apply+archive` | `unrelated` | `mixed`. If `mixed`/ambiguous (including apply done but archive still open with no bundling choice), ask before committing.
3. Choose **area** from the vocabulary (primary path if multi-area). Draft **one** subject from the naming rules above.
4. Stage intentional paths for that classification — not blind `git add -A` when unrelated files are present.
5. Commit with PowerShell-safe `-m`. No amend unless the user explicitly requested it and separate amend-safety rules allow.
6. Show new hash + `git status`. **Do not push**; refuse if asked.
