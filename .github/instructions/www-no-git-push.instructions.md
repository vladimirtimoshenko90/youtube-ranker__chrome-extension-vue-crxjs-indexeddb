---
applyTo: "**"
---

# Never git push

Do **not** run `git push`, force-push, push tags/branches, or any equivalent remote publish (including agent-driven `gh` flows that push).

This applies **even when the user explicitly asks** to push. Remote publish is solely the user's responsibility.

If asked to push: refuse in one or two short sentences and tell them to push locally themselves. Do not offer workarounds that still publish to a remote.
