---
name: newsletter-md
description: Turn this month's news into a newsletter to print (A4 or US Letter, 2 or 3 columns, numbered pages) and an email that renders everywhere (table HTML, inline styles, 600 px), plus a plain-text version. Use when the user wants a newsletter, a parish bulletin, a school or company newsletter, a neighbourhood or club bulletin, or a magazine issue, as a printable file or an email to paste into a mail tool. Never sends email.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/newsletter-md/
  repository: https://github.com/isatimur/newsletter-md
---

# newsletter-md

Turn the user's news into one JSON file, then into three files: a print newsletter (HTML, with pages), an email (HTML) and a plain-text email. The engine writes files. It never sends email.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/newsletter-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/newsletter-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/newsletter-md.mjs` runs the same engine. Without a clone, `npx github:isatimur/newsletter-md help` works.

Below, `ENGINE` stands for the full path to `scripts/newsletter-md.mjs`.

## Rules

- **Never invent facts.** Use only the dates, times, places, prices, names and quotes the user gives. Ask for what is missing. No invented numbers, no invented testimonials.
- **Keep the user's words.** Fix spelling and tidy lists. Do not add claims or slogans.
- **Keep the user's files.** Do not overwrite or delete their notes, JSON or pictures.
- **Never send email.** Do not call a mail API. Give the user the files and say how to paste the HTML into their mail tool.
- Write in the user's language and set `lang`. Arabic, Hebrew, Persian and Urdu set the page right to left.
- **Every picture needs alt text** that says what it shows. Ask if you do not know.
- **The footer needs an unsubscribe link.** Ask for the real one, or for the merge tag their mail tool uses (for example `{{unsubscribe_url}}`). Never invent a URL. Also ask for a postal address.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- the newsletter's name, a tagline, the issue number and the date;
- the articles, grouped into sections (a few lines each, with a byline if there is one);
- events: title, date, time, place;
- one callout, if there is a notice that must stand out;
- the footer: unsubscribe link, postal address, a web copy URL if one exists;
- pictures: a file path or an https URL, and what each shows.

If the user says "no questions", take the defaults: theme `company`, A4, 2 columns, no callout. Say which defaults you took.

### 2. Write the JSON

Write `news.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md). The shape:

```json
{
  "lang": "en",
  "masthead": { "title": "The Lantern", "tagline": "News from the parish", "issue": "No. 14", "date": "March 2027" },
  "sections": [
    { "title": "From the vicarage", "articles": [
      { "title": "A quiet road to Easter", "byline": "The Vicar", "body": "Lent is a good time to slow down.\n\n- Sundays at 10:30\n- Wednesdays at 19:30" }
    ] }
  ],
  "events": [{ "title": "Jumble sale", "date": "Sat 20 March", "time": "10:00", "place": "Parish hall" }],
  "footer": { "address": "Parish Office, Church Lane", "unsubscribe_url": "{{unsubscribe_url}}" }
}
```

Article text is tiny Markdown: paragraphs, `**bold**`, `*italic*`, `[label](https://url)`, lists. Nothing else.

### 3. Validate

```bash
node "ENGINE" validate news.json
```

Fix every error and run it again. Read the warnings: a missing address, an http image, a local image in an email.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render a preview and ask the user to pick. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview news.json --out news-previews.html
```

Open the file (`open` on macOS, `xdg-open` on Linux, `start` on Windows). It shows page one in three themes. Add `--themes parish,school,literary` to choose which.

### 5. Render

```bash
node "ENGINE" render news.json --format all --theme parish --paper a4 --columns 2 --out-dir out
```

This writes `out/news.html` (print), `out/news.email.html` and `out/news.txt`. `--format print`, `email` or `text` writes one file; add `--out file`.

Email pictures must be hosted. If the pictures are local files, ask where the user will upload them and add `--image-base https://example.com/news/`. Without it, the email embeds them for preview only, and Gmail and Outlook will not show them.

Open `out/news.html`. To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf out/news.html` writes a PDF when Playwright is installed.

## Report back

Tell the user the three file paths, the theme, the paper, the page count (the print page says "Page 1 of N"), and any warnings. Remind them to send the email to themselves first, and that the unsubscribe link must work.

## Troubleshooting

- **The last page holds only a few lines.** Cut a paragraph, or use `--columns 3`.
- **Fonts look plain offline.** Print themes load Google Fonts. `--no-webfonts` skips them on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The email shows no pictures.** The images are local files. Use `--image-base` with the address where you upload them.
