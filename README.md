# newsletter-md

[![CI](https://github.com/isatimur/newsletter-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/newsletter-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/newsletter-md)](https://github.com/isatimur/newsletter-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/newsletter-md/)

Give your agent this month's news, get a newsletter to print and an email that renders everywhere.

![Page one of a printed parish newsletter in the parish theme](site/shots/parish.jpg)

newsletter-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/newsletter-md/

## What it does

- Turns your news into one small JSON file, and the JSON into three files: a print newsletter, an email and a plain-text email.
- Print: A4 or US Letter, two or three columns, as many pages as the text needs, a page number on each.
- Email: tables, inline styles, 600 px wide, bulletproof buttons, no script and no external CSS. Tests check every tag and attribute.
- Five themes: parish bulletin, school playful, company internal, neighbourhood association, literary magazine.
- Escapes all user text. Sets right-to-left pages for Arabic, Hebrew, Persian and Urdu. Needs alt text on every picture.
- Never sends email. It writes files for you to send.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/newsletter-md
/plugin install newsletter-md@newsletter-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/newsletter-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/newsletter-md render news.json --format all --out-dir out
```

## Ask your agent

> Make the March newsletter for St Aldric's parish. The jumble sale is on the 20th. Use the parish look.

The skill will:

1. Ask for the news and details it does not have yet, including your unsubscribe link and postal address.
2. Write a JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show page one in three themes, so you can pick one.
5. Render the print file, the email and the text, and tell you where they are.

The skill never invents dates, names or quotes.

## Themes

| | |
| --- | --- |
| ![Parish theme](site/shots/parish.jpg) **parish**: rules, small caps, Caslon | ![School theme](site/shots/school.jpg) **school**: round letters, colour pills |
| ![Company theme](site/shots/company.jpg) **company**: navy band, mono labels | ![Neighbourhood theme](site/shots/neighbourhood.jpg) **neighbourhood**: notice board, Portuguese example |
| ![Literary theme, in Arabic](site/shots/literary.jpg) **literary**: big masthead, Arabic example | |

More in [skills/newsletter-md/references/themes.md](skills/newsletter-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/newsletter-md.mjs <command>`.

```text
newsletter-md validate <news.json>
newsletter-md render   <news.json> [--format print|email|text|all] [--theme <id>] [--paper a4|letter]
                       [--columns 2|3] [--out file | --out-dir folder] [--image-base <url>]
newsletter-md preview  <news.json> [--themes a,b,c] [--out previews.html]
newsletter-md pdf      <news.html> [--out news.pdf]    # only when Playwright is installed
newsletter-md themes
```

Email pictures must live on the web. Upload your image files and pass `--image-base https://your.site/path/`. The input format is in [skills/newsletter-md/references/schema.md](skills/newsletter-md/references/schema.md) and [schema/newsletter-md.schema.json](schema/newsletter-md.schema.json). The five examples in [examples/](examples/) are fictional; one is Portuguese and one is Arabic.

## Develop

```bash
npm test             # engine, email, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x columns prints with numbered pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
