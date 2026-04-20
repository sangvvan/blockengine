# Skill: design/tool

## Purpose
Platform conventions for desktop/CLI tools.
Design Agent uses this when PLATFORM=tool — for developer tools,
internal utilities, CLIs, TUIs, or admin panels.

## Scope
- CLI output formatting (terminal colors, tables)
- TUI layouts (curses-style, Bubble Tea, textual)
- Minimal desktop UI (Electron admin panels, Tauri tools)
- Config files and command interfaces

## CLI output design

### Color usage
Limit to 6 semantic colors — works in both light and dark terminals:
```
Default text  → no color (terminal default)
Success       → green
Warning       → yellow
Error         → red
Info          → cyan
Muted         → dim (50% opacity)
```

Never hardcode background colors — users have themed terminals.

### Symbols (Unicode, fallback to ASCII)
```
✓  → success     (ASCII: [OK])
✗  → error       (ASCII: [X])
⚠  → warning     (ASCII: [!])
→  → action      (ASCII: ->)
•  → bullet      (ASCII: *)
```

Detect `NO_COLOR` env var and disable color if set.
Detect non-TTY output and disable color/symbols.

### Progress indicators
- Determinate: progress bar with percentage
- Indeterminate: spinner (single character rotating)
- Long operations: status messages, not silent waits

### Table output
Use box-drawing characters for structure:
```
┌─────────┬─────────┐
│ Header  │ Header  │
├─────────┼─────────┤
│ Cell    │ Cell    │
└─────────┴─────────┘
```

Fallback to ASCII `|` and `-` when Unicode unsupported.

### Width awareness
- Respect `$COLUMNS` terminal width
- Truncate long lines with ellipsis
- Wrap text at word boundaries where possible
- Never output lines wider than 80 chars by default

## TUI layout patterns

Common layouts for terminal apps:
- Single column: docs, logs
- Split pane: list + detail (like email clients)
- Three column: navigation + list + detail (IDE style)
- Modal overlay: forms, confirmations on top of main view

### Input patterns
- Single keystroke commands for common actions (vim-style)
- Tab for autocomplete
- Ctrl+C to cancel (always)
- ? for help (always)
- q to quit (always)

## Command-line conventions (POSIX-ish)

### Flag styles
```
--long-name             standard long flag
--long-name=value       long flag with value
--long-name value       also acceptable
-s                      short flag
-sV                     stacked short flags
--                      end of flags
```

### Exit codes
```
0   success
1   general error
2   misuse (bad arguments)
64  command line usage error (sysexits.h)
74  input/output error
126 permission denied
127 command not found
```

### Help output structure
```
NAME
    tool-name — one-line description

USAGE
    tool-name [OPTIONS] <ARGUMENTS>

OPTIONS
    -f, --flag          what this flag does
    -v, --verbose       increase output verbosity

EXAMPLES
    tool-name --flag arg
        Description of what this example does

SEE ALSO
    related-tool(1), docs-url
```

### Error messages
Format: `tool-name: error description`
Include suggestions when possible:
```
food-cli: error: unknown command 'instal'
did you mean 'install'?
run 'food-cli --help' for usage
```

## Mockup output format
For CLI tools, "mockups" are example terminal sessions:
```markdown
## Expected output — food-cli list products

$ food-cli products list --category=dried-fruit

┌────────────┬─────────────────────┬──────────┬────────┐
│ ID         │ Name                │ Price    │ Stock  │
├────────────┼─────────────────────┼──────────┼────────┤
│ prod_abc12 │ Dried Jackfruit 200g│ ₫85,000  │ 50     │
│ prod_def34 │ Dried Mango 150g    │ ₫65,000  │ 120    │
└────────────┴─────────────────────┴──────────┴────────┘

3 products · 2 in stock · 1 low stock
```

## Never in tool specs
- Hardcoded color backgrounds (breaks themed terminals)
- Emoji-only symbols without ASCII fallback
- Assuming Unicode support without detecting
- GUI-heavy elements in a CLI tool
- Removing standard keyboard shortcuts (Ctrl+C, q, ?)
- Outputting machine-unreadable data without a `--json` flag option
