# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `newsletter-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders three files.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`. It writes files and never sends email.
- Print newsletter: A4 or US Letter, two or three columns, multiple pages, a page number on every page, headings kept with their text, a balanced last page.
- Email HTML: tables, inline styles only, 600 px, bulletproof buttons, dark-mode friendly colours, no script or external CSS. Tests check forbidden tags and attributes.
- Plain-text email, wrapped at 72 characters.
- Five themes: `parish`, `school`, `company`, `neighbourhood` and `literary`.
- A safe Markdown subset for articles: paragraphs, bold, italic, links and lists. Images need alt text. Footers need an unsubscribe link.
- Five fictional example newsletters, including one in Portuguese and one in Arabic (right to left).
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/newsletter-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/newsletter-md/releases/tag/v0.1.0
