# Resume JSON

The input is a [JSON Resume](https://jsonresume.org/schema) document. A file made for another JSON Resume tool works as it is. resume-md settings live in `meta`. The JSON Schema is in [../schema.json](../schema.json).

Only `basics.name` is required. A field resume-md does not print gives a warning, never an error.

## basics

| Field | Limit | What it holds |
| --- | --- | --- |
| `name` | 120 characters | The person's name as they write it. Required. |
| `label` | 160 characters | The job title or headline under the name. |
| `email`, `phone`, `url` | | Contact. Printed as text, and as links in the HTML. |
| `location` | | `city` and `region` or `countryCode`. The street address and postal code are never printed. |
| `profiles` | | `[{ "network", "username", "url" }]`. The URL prints without `https://`. |
| `summary` | 2000 characters | Two to four sentences. A blank line starts a new paragraph. |
| `image` | | Never printed. |

## Sections

Each section is a list. Dates are `2021`, `2021-03` or `2021-03-14`. A missing `endDate` prints as "Present".

| Section | Fields resume-md prints |
| --- | --- |
| `work` | `name` (employer), `position`, `location`, `startDate`, `endDate`, `summary`, `highlights`, `url` |
| `volunteer` | `organization`, `position`, `location`, `startDate`, `endDate`, `summary`, `highlights`, `url` |
| `education` | `institution`, `studyType`, `area`, `location`, `startDate`, `endDate`, `score`, `courses`, `summary`, `highlights`, `url` |
| `projects` | `name`, `description`, `roles`, `entity`, `startDate`, `endDate`, `highlights`, `keywords`, `url` |
| `publications` | `name` (title), `authors`, `publisher` (venue, volume, pages), `releaseDate`, `url`, `summary` |
| `awards` | `title`, `awarder`, `date`, `summary` |
| `certificates` | `name`, `issuer`, `date`, `url` |
| `skills` | `name`, `level`, `keywords` |
| `languages` | `language`, `fluency` |
| `interests` | `name`, `keywords` |
| `references` | `name`, `reference` |

`authors` is a resume-md extension. The person's own name prints in bold: it matches `basics.name` and every name in `meta.authorNames`.

A highlight holds up to 500 characters; a summary or description up to 1500.

## meta

| Field | Values | Default | What it does |
| --- | --- | --- | --- |
| `theme` | `swiss`, `editorial`, `mono`, `accent`, `academic` | `swiss` | See [themes.md](themes.md). |
| `paper` | `a4`, `letter` | `a4` | Portrait. |
| `pages` | `1`, `2` | `1` | The most pages. The type shrinks to fit, never below 9 pt. |
| `ats` | `true`, `false` | `false` | One column, one reading order. |
| `lang` | language tag | `en` | Section names and dates. `ar`, `he`, `fa`, `ur` print right to left. Section names ship for en, ar, he, es, fr, de and pt. |
| `order` | list of section keys | theme order | Sections to put first. |
| `labels` | `{ "work": "Clinical experience" }` | standard names | Rename a section. Hiring software looks for the standard names, so the engine warns. |
| `authorNames` | list of text | | Other spellings of the person's name in author lists, such as `"W. Kamau"`. |

Command-line flags win over `meta`.

## Write it well

- Start each highlight with a verb: "Built", "Ran", "Cut".
- Keep a number only when the user gave it.
- One page holds about 3800 characters of text. `validate` warns when the CV holds more.
