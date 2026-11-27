# Tasks

## 1. OpenSpec context — YRC + Atlassian MCP

- [x] 1.1 Update the issue-tracking line(s) in `openspec/config.yaml` `context:` so agents know work is in Jira project **YRC** and should use the preconfigured Atlassian MCP (`jira_*`) to read/search issues instead of inventing ticket content — verify the YAML still parses and `openspec doctor` reports root OK
- [x] 1.2 Confirm there is no separate Cursor rule or skill change for this (context-only) and that the wording does not duplicate two conflicting YRC paragraphs — verify by reading `openspec/config.yaml` and listing `.cursor/rules/`

## Workflow follow-up

- Plan commit example: `tooling: document Atlassian MCP for YRC tickets (plan)`
- After apply + archive: `tooling: point OpenSpec context at Atlassian MCP for YRC`
