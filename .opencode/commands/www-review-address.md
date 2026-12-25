---
description: Evaluate another agent's review, then make worthwhile fixes and related improvements
---

# www-review-address

Read the other agent’s code-review output supplied after this command or in the message. Derive the pending changes from Git in the current checkout and check the suggestions against them. If the notes clearly concern different changes, say so and stop. If there is no review output, ask for it. Then:

- Fix issues that are real and worth fixing. You may use a better solution than the reviewer suggested.
- Make other directly relevant improvements when they clearly make the code better.
- Skip suggestions that are incorrect, out of scope, not worthwhile, or would make the project worse.

Run relevant checks and format edited files as required by project rules. Preserve unrelated work; do not stage, commit, or push.

Finish with a concise, professional summary of what changed and the checks run, or why you chose not to change anything.
