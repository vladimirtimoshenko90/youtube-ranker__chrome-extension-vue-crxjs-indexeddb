# Proposal

## Why

OpenSpec already names Jira project YRC as the issue tracker, but agents are not told that an Atlassian MCP is preconfigured for reading and searching those tickets. Without that hint, propose/explore work invents or skips ticket detail instead of loading YRC issues via MCP.

## What Changes

- Extend `openspec/config.yaml` `context:` with one short line: work is tracked in Jira project **YRC**; use the preconfigured Atlassian MCP (`jira_*` tools) to read/search issues rather than inventing ticket content.
- Optionally tighten the existing YRC issue-tracking sentence so project key + MCP usage sit together without duplicating guidance.
- No product/runtime behavior changes; no new Cursor rule (OpenSpec context is enough for propose/explore).

## Capabilities

### New Capabilities

- None — `skip_specs: true` (tooling/docs only; no product requirement changes).

### Modified Capabilities

- None.

## Impact

- `openspec/config.yaml` — one (or two tightly related) context line(s).
- Future OpenSpec propose/explore/apply sessions that need ticket facts — expected to use Atlassian MCP for YRC.
- Out of scope: configuring or installing MCP servers; documenting Confluence tools; a dedicated always-on Cursor rule; changing commit naming; product extension code.
