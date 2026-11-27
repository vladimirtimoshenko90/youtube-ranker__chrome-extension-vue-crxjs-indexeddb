# Design

## Context

See proposal.md — Why. `openspec/config.yaml` already says issue tracking is Jira project YRC and proposal rules require naming the `YRC-*` key when an issue exists. It does not mention the Atlassian MCP agents can use to load those issues. No Cursor rule is needed for this; OpenSpec context is loaded on propose/explore.

## Goals / Non-Goals

**Goals:**

- Make agents prefer Atlassian MCP (`jira_*`) for YRC ticket facts during OpenSpec work.
- Keep the addition to one short `context:` line (or a tight rewrite of the existing YRC sentence) so context stays scannable.

**Non-Goals:**

- Installing, auth, or troubleshooting MCP servers.
- Documenting Confluence MCP tools.
- A new always-on Cursor rule or skill.
- Changing commit subject rules or product code.

## Decisions

### 1. Put the MCP hint in OpenSpec `context:`, not a Cursor rule

**Choice:** Extend the existing issue-tracking context sentence (or add one adjacent line) in `openspec/config.yaml`.

**Rationale:** Propose/explore already inject OpenSpec context; that is when ticket lookup matters. An always-apply Cursor rule would over-broadcast session tooling that is not always relevant.

**Alternatives considered:** New `www-jira-mcp` rule — rejected (noise). Skill-only mention — rejected (propose may not load that skill).

### 2. Wording contract

Keep language imperative and concrete, roughly:

- Project key is **YRC** (not other Jira projects).
- Use the **preconfigured Atlassian MCP** and its `jira_*` tools to read/search issues.
- Do **not invent** ticket titles/descriptions when MCP can supply them.

Fold into / replace the current “Issue tracking: Jira project YRC…” line so we do not leave two overlapping YRC paragraphs.

**Alternatives considered:** Long MCP how-to — rejected (setup is out of scope). Naming a specific MCP server display name — optional; `jira_*` / Atlassian MCP is enough for tool discovery.

### 3. `skip_specs: true`

Docs/tooling guidance only; no product requirement deltas.

## Risks / Trade-offs

- [MCP unavailable / needsAuth in a session] → Context still points agents at the right place; if tools fail, agent should report auth/setup rather than invent tickets.
- [Over-eager Jira calls on every tiny change] → Wording should imply use when a YRC issue is relevant, not mandatory polling for tooling-only work without a ticket.

## Migration Plan

1. Edit `openspec/config.yaml` context per Decision 2.
2. Smoke: `openspec doctor` / context still loads; no other files required.
3. Archive with apply commit per house cadence (`tooling` area).
