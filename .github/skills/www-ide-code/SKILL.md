---
name: www-ide-code
description: Open the current working directory in a new Visual Studio Code window
disable-model-invocation: true
---

# www-ide-code

Open the current working directory in a new Visual Studio Code window. Invoked via `/www-ide-code` with no parameters.

Resolve the absolute path of the current working directory, then run `code --new-window "<absolute-path>"`. This should open the checkout or linked worktree this session is currently using; do not search for or choose another worktree. Do not modify files or Git state.

If the `code` command is unavailable or VS Code fails to launch, report the error and stop. Do not install software or change PATH/settings.
