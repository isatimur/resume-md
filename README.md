# resume-md

[![CI](https://github.com/isatimur/resume-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/resume-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/resume-md)](https://github.com/isatimur/resume-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-111316)](https://isatimur.github.io/resume-md/)

Tell your agent about your work, get a CV that reads well to people and to hiring software.

![A backend engineer's CV in the engineer mono theme](site/shots/mono.jpg)

resume-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/resume-md/

## What it does

- Turns notes, an old CV or a LinkedIn export into a [JSON Resume](https://jsonresume.org/schema) file. Your existing JSON Resume file works as it is.
- Prints one HTML page for A4 or US Letter, one or two pages. The type shrinks to fit, never below 9 pt.
- Ships five themes, each with its own type and layout, and an ATS-safe mode for each.
- Exports plain text and Markdown in the same order as the page.
- Prints Arabic, Hebrew, Persian and Urdu right to left, and escapes all user text.
- Never invents an employer, a date or a result. It asks instead.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/resume-md
/plugin install resume-md@resume-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/resume-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/resume-md render resume.json --theme swiss
```

## Ask your agent

> Make my CV from these notes. One page, A4. I want it to look calm and serious.

The skill will:

1. Ask for the facts it does not have yet, such as a start date.
2. Write a JSON Resume file next to your notes and validate it.
3. Show your CV in three themes, so you can pick one.
4. Render the page, plus an ATS-safe page and plain text if you want them.

## Themes

| | | |
| --- | --- | --- |
| ![Swiss grid theme, an Arabic CV](site/shots/swiss.jpg) **swiss**: strict grid, one red accent | ![Editorial serif theme, a chef's CV](site/shots/editorial.jpg) **editorial**: magazine serif, drop cap | ![Engineer mono theme, a backend engineer's CV](site/shots/mono.jpg) **mono**: monospace headings, ISO dates |
| ![Accent column theme, a career changer's CV](site/shots/accent.jpg) **accent**: cobalt column, big name | ![Classic academic theme, a researcher's CV](site/shots/academic.jpg) **academic**: Garamond, numbered publications | ![The academic CV in ATS-safe mode](site/shots/ats.jpg) **ATS-safe**: one column, one order |

More in [skills/resume-md/references/themes.md](skills/resume-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/resume-md.mjs <command>`.

```text
resume-md validate <resume.json>
resume-md render   <resume.json> [--theme swiss|editorial|mono|accent|academic] [--paper a4|letter]
                                 [--pages 1|2] [--ats] [--format html|txt|md] [--out cv.html]
resume-md preview  <resume.json> [--themes a,b,c|all] [--out previews.html]
resume-md pdf      <cv.html> [--out cv.pdf]    # only when Playwright is installed
resume-md themes
```

The input format is in [skills/resume-md/references/schema.md](skills/resume-md/references/schema.md) and [schema/resume-md.schema.json](schema/resume-md.schema.json). The five people in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, ATS, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x mode prints within its pages, in one reading order
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
