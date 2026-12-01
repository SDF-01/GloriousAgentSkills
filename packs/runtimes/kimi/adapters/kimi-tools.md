# Kimi Code tool mapping (adapter only)

These mappings are for **Kimi Code**, not Cursor.

| Skill language | Kimi tool |
|---|---|
| Ask the user / multiple choice | `AskUserQuestion` |
| TodoWrite / task list | `TodoList` |
| Task tool / subagent dispatch | `Agent` (`coder`, `explore`, `plan`) |
| Skill tool | native `Skill` |
| Read / Write / Edit / Bash / Grep / Glob | same family of tools by exposed names |
| Fetch URL / web search | `FetchURL` / `WebSearch` |

On Cursor, use Cursor tools (`Read`, `Write`, `Shell`, `Grep`, `Task`, etc.) instead.
