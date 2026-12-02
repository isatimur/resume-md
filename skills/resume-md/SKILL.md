---
name: resume-md
description: Turn what a person tells you about their work into a print-ready CV (résumé) on A4 or US Letter, one or two pages, as one HTML file they print or save as PDF, plus an ATS-safe version, plain text and Markdown for job portals. Input is a JSON Resume file. Use when the user wants a CV or résumé, wants to update, redesign or shorten one, asks for an ATS-friendly CV, or pastes an old CV, a LinkedIn export or notes about their jobs.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/resume-md/
  repository: https://github.com/isatimur/resume-md
---

# resume-md

Turn what the user tells you about their work into a CV. You write a JSON Resume file; the engine prints it as one HTML page sized for A4 or US Letter. The user opens it and prints it, or saves it as PDF. The same file also gives an ATS-safe page, plain text and Markdown.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/resume-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/resume-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/resume-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/resume-md.mjs`.

## Rules

- **Never invent facts.** Use only the employers, job titles, dates, places, numbers and results the user gives. Never guess a date, round up a number or add a skill they did not name. When something is missing, ask; when they do not know, leave the field out.
- **Keep the user's words.** You may tighten a sentence, fix spelling, start bullets with a verb and cut repeats. Do not add claims, adjectives of praise or results. If a bullet has no result, keep it without one.
- **Keep the user's files.** Do not overwrite or delete their notes, an old CV or an existing JSON file. Write a new file next to them.
- **No photo, age, marital status or national ID.** The engine never prints a photo. Leave the others out unless the user asks for them.
- Write the CV in the user's language. Set `meta.lang` so section names and dates follow it, and so Arabic, Hebrew, Persian and Urdu print right to left.

## Workflow

### 1. Collect the facts

Read what the user gave you: notes, an old CV, a LinkedIn export, or an existing JSON Resume file (it works as it is). Then ask, in one message, only for what is missing:

- name, job title they want under the name, email, city;
- for each job: employer, title, start and end month, and two to four things they did or changed;
- education, and any certifications, languages or publications;
- the paper (A4 or US Letter) and the page limit (one page, or two for long careers and academic CVs).

If the user says "no questions", take the defaults: A4, one page, theme picked in step 4. Leave out what you do not know. Say which defaults you took.

### 2. Write the JSON

Write `resume.json` next to the user's notes. It is a [JSON Resume](https://jsonresume.org/schema) document; resume-md settings go in `meta`. Every field is in [references/schema.md](references/schema.md).

```json
{
  "basics": {
    "name": "Ingrid Solberg",
    "label": "Senior Backend Engineer",
    "email": "ingrid.solberg@example.com",
    "location": { "city": "Minneapolis", "region": "MN" },
    "summary": "Backend engineer with nine years on payment and logistics systems."
  },
  "work": [
    {
      "name": "Quillfeather Payments",
      "position": "Senior Backend Engineer",
      "startDate": "2021-04",
      "highlights": ["Led the move of card authorisation from a single Rails app to three Go services."]
    }
  ],
  "education": [{ "institution": "Red Cedar University", "studyType": "BS", "area": "Computer Science", "endDate": "2015-05" }],
  "skills": [{ "name": "Languages", "keywords": ["Go", "Python", "SQL"] }],
  "meta": { "paper": "letter", "pages": 1, "lang": "en" }
}
```

Dates are `2021`, `2021-04` or `2021-04-14`. Leave `endDate` out for a current job: it prints as "Present".

### 3. Validate

```bash
node "ENGINE" validate resume.json
```

Fix every error and run it again. Read the warnings too. A warning that the CV holds too much text for its pages means: cut words, or ask the user whether two pages are fine. A warning about a missing start date means: ask the user. Never fill it in yourself.

### 4. Show three themes

Skip this step when the user named a theme. Otherwise render the preview and ask the user to pick one. The engine picks three themes that suit the CV; the themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview resume.json --out resume-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows. Use `--themes all` to show all five.

### 5. Render and open

```bash
node "ENGINE" render resume.json --theme swiss --out resume.html
```

Open `resume.html`. To print: margins "None", "Background graphics" on, scale 100%. The type shrinks to fit the page limit, but never below 9 pt. If the page shows a yellow note that the text does not fit, cut words or allow two pages (`--pages 2`).

For job portals and hiring software, also make:

```bash
node "ENGINE" render resume.json --ats --out resume-ats.html      # one column, one reading order
node "ENGINE" render resume.json --format txt --out resume.txt    # paste into web forms
node "ENGINE" render resume.json --format md --out resume.md      # for a README or a wiki
```

`node "ENGINE" pdf resume.html --out resume.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output paths, the theme, the paper and the page count, and any warnings. List any facts you left out because you did not have them. Keep it short.

## Troubleshooting

- **Text looks small.** The CV is long, so the type shrank to fit. Cut text, or allow two pages.
- **A job portal reads the CV badly.** Send the ATS-safe page (`--ats`) as PDF, or paste the plain text.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
