# pi-smart-enter

Context-aware Enter key for the pi prompt editor.

## Behavior

| Input | Enter | Ctrl+Enter |
|---|---|---|
| Normal prompt (including empty) | Inserts a newline, like Ctrl+J | Submits |
| Single-line slash command (`/quit`, `/model ...`) | Submits normally | Submits |
| Single-line bash command (`!ls`, `!!cmd`) | Submits normally | Submits |

- Command detection uses the raw editor text: first character must be `/` or `!`, and the text must be a single line. Leading whitespace makes it normal prompt text.
- With an autocomplete menu open, Enter accepts the selected completion as usual; Ctrl+Enter applies the completion and then submits.
- Only the main prompt editor is affected. Extension dialogs are unchanged.
- Applies on `session_start` and restores the previous editor factory on `session_shutdown`.

## Install

From a local checkout or git URL:

```bash
pi install ./pi-enter
pi install https://github.com/<user>/pi-smart-enter
```

Or load for one run:

```bash
pi -e ./extensions/smart-enter.ts
```

## Keys and caveats

- `Enter` and `Ctrl+Enter` are hardcoded; `keybindings.json` is not consulted. The extension assumes pi's default editor keybindings.
- `Ctrl+Enter` requires a terminal that reports modified Enter keys via Kitty keyboard protocol or xterm `modifyOtherKeys` (iTerm2, WezTerm, Ghostty, Kitty, Windows Terminal).
- In tmux, use tmux >= 3.2 with `set -g extended-keys on`. tmux 3.2–3.4 only need that line (xterm `modifyOtherKeys` is supported); tmux 3.5+ should also set `set -g extended-keys-format csi-u`. Restart the tmux server after changing the config.
- Terminals/multiplexers that collapse `Ctrl+Enter` into plain `Enter` fall back to smart Enter behavior: newline for normal prompts, submit for commands.
- Other extensions that replace the main editor conflict with this one; the last one loaded wins.
