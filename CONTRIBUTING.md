# Contributing

Thanks for helping. Bug reports, theme ideas and small fixes are all welcome.
For a big change, open an issue first so we can agree on the plan.

## Set up

You need Node 20 or newer. There is nothing to install.

```bash
git clone https://github.com/isatimur/resume-md.git
cd resume-md
npm test
```

The engine has no runtime dependencies. Keep it that way.

## Where things live

- `skills/resume-md/`: the skill. `SKILL.md`, `references/`, `schema.json` and the engine in `scripts/`. This folder is all that `npx skills add` copies, so the engine must work from here alone.
- `cli/resume-md.mjs`: a thin wrapper for `npx resume-md`. Do not add a top-level `bin/` or `themes/` folder; they break plugin install.
- `schema/resume-md.schema.json`: the public schema. `skills/resume-md/schema.json` is a copy, and a test keeps them equal.
- `scripts/`: repo tools (site, shots, og image, print check, repo check). They are not shipped to npm.

## Run the checks

```bash
npm test             # unit tests
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x mode prints within its pages, in one reading order
```

`print-check`, `site`, `og` and `shots` need Playwright. The scripts look for it in this order:
the `PLAYWRIGHT_PATH` environment variable, a local `playwright` install, then the global install of your Node.

```bash
npm install --no-save playwright && npx playwright install chromium
```

## Add a theme

1. Copy a theme in `skills/resume-md/scripts/themes/` to `<id>.mjs`.
2. Set `id`, `label`, `mood`, `kind`, `fonts`, `base`, `pad`, `order` and `dateStyle`, and write the CSS. Scope every rule to `.theme-<id>`, and style `.theme-<id>.ats` as one column.
3. In every `font-family`, put the Noto fallbacks (Arabic, Hebrew, JP, then Noto Sans or Serif) right after your own faces and before any system font. On macOS, Arial and Helvetica carry Arabic glyphs and would catch the script first. A test checks this.
4. Register it in `themes/index.mjs`, add the id to the `meta.theme` enum in `schema/resume-md.schema.json`, then copy that file to `skills/resume-md/schema.json`.
5. Add a row to `skills/resume-md/references/themes.md`.
6. Run `npm test`, `npm run print-check` and `npm run site`. Look at the shots.

The tests render every theme, so a new theme gets the XSS, ATS and reading-order checks for free.

## Examples

Every person in `examples/` is invented. Use `example.com`-style addresses, invented employers and plain, modest results. No real companies, people or statistics.

## Pull requests

- Keep each pull request to one change, squashed to one commit.
- Add or update a test for any change to the engine.
- Write docs in short, plain sentences.
- Add a line to `CHANGELOG.md` under **Unreleased**.
