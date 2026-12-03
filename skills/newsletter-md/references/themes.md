# Themes

Each theme has its own type pairing, layout and email style. List them with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `parish` | Centred masthead between double rules, small-caps headings, justified Caslon with drop caps, wine red. | Parish, church, temple and chapel bulletins. Anything calm and traditional. |
| `school` | Round Fredoka letters, colour pills, tilted badges, rounded pictures. | Schools, nurseries, clubs for children. |
| `company` | Full-width navy masthead, mono labels, numbered sections, IBM Plex, one teal signal. | Internal company news, team updates, three-column issues. |
| `neighbourhood` | Notice-board look: green masthead block, marigold badge, slab-serif headings, tile dates, flat-shadow callout. | Residents' associations, village and street news. |
| `literary` | Huge italic masthead, hairlines, roman-numeral sections, Newsreader text with drop caps, pull-quote callout. | Magazines, reading groups, libraries, essays and poems. |

## Pick a theme

- The user named one: use it.
- Not sure: run `preview` and let the user choose by eye. It shows page one in three themes.
- Right-to-left text works in every theme. `literary` and `parish` read best with Arabic and Hebrew.
- Three columns (`--columns 3`) suit short items and event lists. Two columns suit longer articles.

## Email

The email carries each theme's colours, layout and a web-safe font stack. Web fonts do not work in most mail apps, so the email looks like the theme, not a copy of the print type.
