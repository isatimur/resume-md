# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `resume-md` for Claude Code, Cursor, Codex and other agents. The skill collects the facts, asks for what is missing, writes a JSON Resume file, validates it, shows three theme previews and renders the CV. It never invents employers, dates or results.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Input compatible with the JSON Resume schema. resume-md settings live in `meta`.
- Print-ready HTML for A4 and US Letter, one or two pages. The type shrinks to fit, never below 9 pt.
- Five themes: `swiss`, `editorial`, `mono`, `accent` and `academic`, each with an ATS-safe mode: one column, one reading order, standard section names, words instead of icons.
- Plain-text and Markdown exports in the same order as the page.
- Section names and dates in English, Arabic, Hebrew, Spanish, French, German and Portuguese. Right-to-left pages for Arabic, Hebrew, Persian and Urdu, with Noto fallbacks right after each theme's own faces.
- Five fictional examples: an ICU nurse (Arabic), a backend engineer, a chef, a researcher (two pages, publications) and a career changer.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/resume-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/resume-md/releases/tag/v0.1.0
