# Newsletter JSON

One newsletter is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Top level

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `masthead` | yes | object | `title` (required, 80), `tagline` (140), `issue` (40), `date` (40). Lengths are in characters. |
| `sections` | yes | list, 1 to 8 | Each: `title` (required, 80) and `articles` (1 to 8). 20 articles in total at most. |
| `footer` | yes | object | `unsubscribe_url` (required), `text` (300), `address` (200), `web_url`. |
| `events` | no | list, up to 12 | Each: `title` (100) and `date` (40) required; `time`, `place`, `note` (200), `url`. |
| `callout` | no | object | `body` (required, 600), `title` (80), `button`, `placement`: `top` (default) or `end`. |
| `theme` | no | text | `parish`, `school`, `company`, `neighbourhood` or `literary`. Default `company`. |
| `paper` | no | text | `a4` (default) or `letter`. |
| `columns` | no | number | `2` (default) or `3`. |
| `lang` | no | language tag | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `preheader` | no | text | The preview line after the subject in mail apps (140). |
| `labels` | no | object | Override fixed words: `events`, `page`, `of`, `readMore`, `viewInBrowser`, `unsubscribe`. Built in for en, pt, es, fr, de, ar, he. |

## Article

`title` (required, 120), `body` (required, 2500), `byline` (80), `image`, `link`.

- `image`: `src` and `alt` are required. `src` is an https URL, a `data:image` URL, or a `.png`, `.jpg`, `.gif` or `.webp` path next to the JSON file. `caption` is optional (160).
- `link` and every `button`: `label` (40) and `url` are required. In email this is a bulletproof button.

## Body: tiny Markdown

- A blank line starts a paragraph.
- A block where every line starts with `- ` is a bullet list. `1. ` starts a numbered list.
- `**bold**`, `*italic*` or `_italic_`, `[label](https://example.com)`.
- Links may be `https:`, `http:` or `mailto:`. Any other link is an error.
- Everything else shows as plain text. HTML never runs.

## Links and the unsubscribe URL

A URL is `https:`, `http:` or `mailto:`, or a merge tag your mail tool fills in: `{{unsubscribe_url}}`, `*|UNSUB|*`, `%unsubscribe%` or `[unsubscribe]`. Use http only if you must. The engine warns.

## Example

```json
{
  "masthead": { "title": "The Lantern", "issue": "No. 14", "date": "March 2027" },
  "sections": [{ "title": "News", "articles": [{ "title": "Jumble sale", "body": "Saturday, **10:00** in the hall." }] }],
  "footer": { "address": "Parish Office, Church Lane", "unsubscribe_url": "{{unsubscribe_url}}" }
}
```

Five full examples are in the repository's `examples/` folder.
