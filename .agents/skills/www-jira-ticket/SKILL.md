---
name: www-jira-ticket
description: >-
  Turn a screenshot, short problem definition, or both into a concise YRC Jira
  ticket, or explain why no ticket should be filed. Use when the user invokes
  www-jira-ticket or /www-jira-ticket, or asks to file a Jira ticket from a
  screenshot or problem report. Uses the preconfigured Atlassian MCP. Does not
  start OpenSpec or implement code.
disable-model-invocation: true
---

# www-jira-ticket

**Job:** Judge the report. If it is a real product issue, file one concise
YRC ticket in the active epic. If it is not, explain why. Stop.

**Do not:** implement code, start an OpenSpec change, invent ticket content,
or attach unsafe screenshots.

Read `openspec/config.yaml` `context` before judging YouTube Ranker behavior.
Use Atlassian MCP `jira_*` tools for every ticket fact. Do not invent keys,
statuses, or summaries.

## 1. Collect input

Need at least one of:

- screenshot or other file
- short problem definition from the user

If both are missing, ask for one of them and stop.

Read every provided image. Use the user's words plus what the image actually
shows. Do not guess a different page or bug.

## 2. Check existing tickets

Search YRC for the same problem before creating anything.

- Same open issue already exists → do not create a duplicate. Return the
  existing key, title, and status.
- Related parent exists → plan to file under that parent when hierarchy
  allows it.

## 3. Decide whether to file

File a ticket only when the report is a real, relevant product issue.

Do **not** file when:

- the current behavior matches project design (`openspec/config.yaml`,
  `openspec/specs/`)
- the user is misreading YouTube or the extension
- the report is not about this product

In those cases, explain the exact misunderstanding or the by-design rule.
Do not create a ticket.

If the report is unclear, ask one short question. Do not file a vague ticket.

## 4. Choose type and parent

Active epic: the YRC epic whose status is **In Progress**. If none is In
Progress, use the current unfinished phase epic. If more than one epic is
In Progress, ask which one.

Hierarchy in YRC:

- Epic → Task or Bug
- Task or Bug → Subtask

Choose:

- **Bug** — existing behavior is broken
- **Task** — new capability
- **Subtask** — the work belongs under an existing Task or Bug

Parent rules:

- Extra YouTube page, or extra location on a page that already injects
  ratings → child of the open “more surface injections” parent when that
  ticket exists (today **YRC-49** under phase-2)
- Reliability of an already supported surface → child of the matching
  stabilize/inject parent when one exists
- Otherwise → direct child of the active epic

If the chosen parent is a Task or Bug, create a **Subtask**. If the parent
is an Epic, create a **Task** or **Bug**.

## 5. Write the ticket

Business language only. Concise.

**Title:** short, specific, no stack traces or selector names.

**Description:** 2–5 short sentences:

- what the user sees
- where it happens
- what should happen

If the root cause is known from code, or there is a strong assumption, add
one brief sentence. Do not write an implementation plan.

Do not put personal YouTube taste, channel fandom, or unrelated commentary
in the title or description. Neutral product wording only.

## 6. Attachments

If every provided image is **neutral**, attach it. National Geographic,
Animal Planet, nature, science, geography, wildlife, and ordinary YouTube
chrome are neutral.

Skip attach only for non-neutral, political, sexual, hateful, or otherwise
unsafe content. If unsure, do not attach and say why.

Attach after create with `jira_update_issue` (`attachments`, or
`attachments_base64` if the MCP cannot read the path). If the path is
outside the repo, copy the file into a temporary workspace path, attach,
then delete the copy. Re-read the issue and confirm the file is listed.
Do not commit attachments.

## 7. Create and confirm

Create the issue with Atlassian MCP. Set parent, type, assignee to the
current Jira user when that is the project habit, and the description.

Then attach any neutral files, re-read the created issue, and confirm
key, type, parent, title, and whether files were attached.

If create fails, report the error. Do not invent a key.

## 8. Reply

**Filed**

```markdown
Created **YRC-N** (`title`) under **PARENT**.
Type: Task | Bug | Subtask
Attachment: attached | not attached (reason)
```

**Not filed**

```markdown
No ticket created.
Reason: ...
```

Do not start OpenSpec propose/apply in this skill. A later OpenSpec change
that implements the ticket must load the YRC key through Atlassian MCP and
put that key in the change artifacts, never in the change-folder name.

## Examples

**File:** Channel Home featured video has no ratings; playlist cards below
it do. Neutral National Geographic screenshot.
→ Subtask under YRC-49, business title, attach screenshot.

**Refuse:** User asks why channel cards cannot be edited.
→ Explain that non-watch surfaces are read-only by design. No ticket.