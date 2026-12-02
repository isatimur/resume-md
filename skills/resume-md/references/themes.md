# Themes

Each theme has its own type and layout. List them with `node "ENGINE" themes`. Every theme also has an ATS-safe mode (`--ats` or `meta.ats: true`): one column, plain headings, the same reading order.

| Theme | Look | Type | Good for |
| --- | --- | --- | --- |
| `swiss` | A strict grid, section names in a side column, a heavy name, one red accent. | Schibsted Grotesk | Any job. The safe, confident default. |
| `editorial` | A magazine profile: centred serif name, drop cap, small capitals between rules. | Newsreader | Hospitality, writing, design, people with a story. |
| `mono` | A README for a person: monospace headings, ISO dates, skills first. | JetBrains Mono and IBM Plex Sans | Engineers, data and technical roles. |
| `accent` | A full-height cobalt column for section names and a big expressive name. | Bricolage Grotesque and Hanken Grotesk | Creative roles, career changers, anyone who wants to be remembered. |
| `academic` | The classic academic CV: years in the margin, small capitals, numbered publications. | EB Garamond | Researchers, PhD students, teaching posts. Education comes first. |

## Pick a theme

- The user named one: use it.
- The CV has publications: show `academic`, `editorial`, `swiss`.
- A technical role: show `mono`, `swiss`, `accent`.
- Otherwise: show `swiss`, `editorial`, `accent`.
- `node "ENGINE" preview resume.json` picks these three for you.

## Scripts

Every theme carries Noto fallbacks right after its own faces, so Arabic, Hebrew, Japanese, Cyrillic and Greek print with the right shapes. The page loads the fallback faces only when the CV uses that script.
