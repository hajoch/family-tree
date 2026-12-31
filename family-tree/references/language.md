# The site in another language

`site/language/` holds one file per language. English (`en.json`) and Norwegian (`nb.json`) are ready. For any other language, do this once, early, before the first build:

1. Copy `en.json` to `<code>.json` (`de`, `es`, `pl`, `ar` ...) and set `"language"` in `content/family.json`.
2. Translate the values, never the keys. Keep every `${...}`, `<b>` and other code exactly as it is, and move it to where the sentence needs it. If a word inside `${...}` stands between quote marks, it is text: translate it too. Use the words a family would use, not official ones.
3. Fill in the grammar part at the top:

| Key | What |
|---|---|
| `dir` | `ltr` or `rtl` |
| `genitive` | how "Anna's" is made: `[[pattern, ending]]`, first match wins. `[["$", ""]]` when nothing is added |
| `of` | "Anna's grandmother": `"{who} {kin}"`, or `"{kin} de {who}"` with an empty genitive |
| `date`, `month_year` | `"{d} {m} {y}"` in the order of the language |
| `grandparents` | the four words: father's father, father's mother, mother's father, mother's mother. Use the general words twice if the language has no special ones |
| `rings`, `ring_far`, `kin`, `kin_far`, `far_from` | names of the generations. `{n}` counts from `far_from` |
| `cousins`, `cousin_far`, `removed`, `removed_far` | sibling, first cousin, second cousin ..., and how a shift in generation is said |
| `before_place` | prepositions that stand before a place name. Empty list when the language has none, or uses endings |

4. Build, and look at the first page, a person, the map and the graphs with `look.mjs`. The build warns about missing keys and uses English for them. Look for words that break the layout: shorten the text, do not change the design.

Headings and field names in the data files (`## Story`, `confirmed`, `father`) stay in English in every language. Only what a reader sees is translated.
