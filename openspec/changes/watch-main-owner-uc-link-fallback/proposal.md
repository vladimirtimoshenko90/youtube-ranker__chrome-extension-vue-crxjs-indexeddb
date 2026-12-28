# Proposal

## Why

On a real watch page (snapshot: `watch-main__bug__uc.html`, channel "AIDA"; filed as YRC-66), the ratings widget never mounts — the scrape fails with `missing-author` and the inject-failure alert shows instead. YouTube renders that page's channel-name link as the canonical `/channel/UC…` URL while the owner's `/@…` handle sits on the avatar link in the same owner element. Watch-main's single-owner path only reads the channel-name link, so pages with this link shape always fail. The extension is right to refuse `UC…` ids as author identity; it just never looks at the other `/@…` link that is present.

## What Changes

- Watch-main single-owner scrape: when the channel-name link yields no `/@…` alias (e.g. it is a `/channel/UC…` link), take the alias from the single `/@…` link elsewhere in the owner chrome (the avatar link), keeping the display name from the channel-name text.
- Guard: the avatar fallback is used only when exactly one `/@…` link exists in the owner chrome, so a multi-author page cannot silently pick one collaborator.
- `UC…` channel ids remain excluded from author identity (unchanged rule).
- New watch-main fixture (from the real snapshot) plus scrape and inject tests, written test-first: failing tests are added before the scraper change and must pass after it.
- No behavior change for pages whose channel-name link already carries a `/@…` handle (all current fixtures).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `surface-injection`: gains a new ADDED requirement for the UC-linked channel-name shape — when the channel-name link carries no `/@…` handle (e.g. `/channel/UC…`) but the owner chrome exposes exactly one other explicit `/@…` link, scrape must use that handle (never the channel id) and must not pick one when multiple such links exist. The existing "Watch-main scrape after SPA home navigation" requirement is MODIFIED in the same delta: its success clause tightens from "an explicit `/@…` author link" to "exactly one explicit `/@…` author link", so the two requirements cannot conflict on multi-link owner chrome.

## Impact

- Primary layer: content-scripts (single file: `src/content-scripts/surfaces/watch-main/scrape.watchMain.ts`).
- Tests: `tests/content-scripts/watch-main/watch-main.scrape.test.ts`, `tests/content-scripts/watch-main/watch-main.inject.test.ts`, new fixture `tests/content-scripts/_fixtures/watch-main/owner-channel-uc-link.html`.
- Shared `scrape.util.ts` (`authorFromDom`, `aliasFromPath`) is NOT modified — home, search, channel-videos, and all other surfaces keep their current code paths and behavior.
- Storage/keying untouched (AuthorReview stays keyed by handle alias).

Out of scope: any change to other surfaces (home, search, channel cards, watch sidebar), shared scrape utilities, storage or key strategy, and using `UC…` ids as author identity. Other surfaces with the same theoretical blind spot are deferred until a real snapshot shows a failure there.

Tied Jira issue: **YRC-66** — "watch-main - injection fails if video link directs to /channel/UC..." (Bug, phase-2 epic YRC-11, destined for subtask placement under YRC-41 "stabilize VideoRating injections"). This change implements that ticket; close YRC-66 when the change is applied and archived.
