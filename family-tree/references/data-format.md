# File formats

`scripts/new_tree.py` creates the folder. `site/build.py` reads all of this and warns about whatever it cannot place. A `*` means the file can be split, one per thread: `people-father.json`, `people-5.json`.

Contents: [Folder](#folder) · [Dates](#dates) · [People](#people) · [Siblings](#siblings) · [A person's page](#a-persons-page) · [Places](#places) · [Pictures](#pictures) · [Sailors](#sailors) · [family.json](#familyjson) · [Other files in content](#other-files-in-sitecontent)

## Folder

```
START.md               read first: numbers, decisions, job list
answers.md             what the family has said
data/people-*.json     people            ancestors/00004-martin-keane.md    the page of no. 4
data/children-*.json   siblings          places/keane-boats.md              a farm, shop, home
data/sailors/10.json   voyages of no. 10 media/<branch>/index.json + files  pictures
leads/                 work notes, never on the site
guides/                these guides, and the country guides you write
site/content/          everything that belongs to the site only
```

**Numbers** are ahnentafel: 1 is the middle, father = 2n, mother = 2n+1. So 4–7 are the grandparents and 8–15 the great-grandparents. Behind no. 5: 10, 11, 20–23, 40–47.

## Dates

Dates have one form in every language, and the site writes them out for the reader: `1901-05-10`, `1901-05`, `1901`, with `about`, `before`, `after` or `mentioned` in front when needed (`about 1840`), or two joined by `or` (`1764 or 1765`). ISO dates inside texts are written out too.

## People

`data/people-<branch>.json`, a list:

```json
{"ahnentafel": 8, "name": "Patrick Keane", "maiden_name": "", "birth_date": "1901-05-10", "birth_place": "Clifden, Galway",
 "death_date": "1961-02-03", "death_place": "Clifden", "place": "Clifden, Galway", "confidence": "confirmed",
 "notes": "Boatbuilder; 1911: Lives in Beach Road with parents and four siblings; 1928: Opens the boatyard",
 "sources": ["Census of Ireland 1911, https://nationalarchives.ie/example", "CH:120"]}
```

- `name`: the name people used, in the order they used it. Women with their own name and `maiden_name`. Leave out people nobody has found: a missing number is shown as a gap, "Unknown" would be shown as a person.
- `living`: `false` for somebody who is dead though no date of death is found. Without a death, anyone born in the last 105 years is treated as living, and the site shows only the year of birth.
- `confidence`: `confirmed`, `probable`, `book`, `guess` (method.md).
- `notes`: facts separated by `; `, in the language of the site. A fact that starts with a year and colon becomes a line in the timeline. No work notes.
- `sources`: text with link, or a book shortcut `CH:120` (page 120 of the book `CH` in family.json).
- `same_person_as`: when cousins married, one ancestor has two numbers. Give the higher number `{"ahnentafel": 77, "name": "...", "same_person_as": 53}` and write everything at the lower one. Leave out the numbers behind the higher one.

## Siblings

`data/children-<branch>.json`. Key: the father's number (the couple's), or the mother's when she had them alone or with another. In order of birth:

```json
{"8": [{"n": 4}, {"name": "Rose Keane", "years": "b. 1935"}, {"name": "John Keane", "years": "1938–2001", "note": "sailmaker in Clifden", "picture": "john-1960.jpg"}, {"all": 1}]}
```

`n` is the one in our line. `with`: the other parent if not the spouse. `only`: `"father"` or `"mother"` if only one of the couple is the parent. `all: 1`: the list is complete. Living people: year only.

`site/content/faces-*.json` cuts a sibling's face out of a group picture: `{"family-1912.jpg": {"Rose": [0.41, 0.33, 0.05]}}` (centre x and y, and radius, as shares of the width, height and width).

## A person's page

`ancestors/00008-patrick-keane.md` (five digits). The sections are always called `## Story`, `## Records`, `## Sources`, whatever the language of the text. Example in writing.md.

- `[3]` or `[3, 5]` points to line 3 in Sources. When Sources exists it replaces `sources` in the JSON.
- On a line of their own: `[[photo: file.jpg]]`, `[[drawing: boatyard | Caption]]`, `[[map: road | Caption]]`, `[[figure: rent | Caption]]`. `[[figure: player]]` and `[[figure: war]]` show the voyages of a sailor.
- `###` headings, `> ` quotes, `- ` lists, tables, `**bold**`, links to people `[Martin](00004-martin-keane.md)`.

## Places

`places/<id>.md`, with the file name in a-z, 0-9 and `-`, since it becomes the link. Farms, shops, workshops, homes and schools that matter in the stories. Five to twenty.

```markdown
# The boatyard in Clifden
- type: workshop
- side: father
- people: 4, 8, 9
- from: 1928
- to: 1979
- pos: 53.4890, -10.0210 | exact
- summary: Here they built currachs and hookers for fifty years.
- label: The boatyard
- picture: advert-1952.jpg

## Story
Text as on a person's page. [1]

## Timeline
- 1928 | The boatyard opens | [1]

## Numbers
- Workers | 4 | [1]

## People
- 1928–1961 | 8 | Boatbuilder and owner
- 1955 | An apprentice | Stayed one year

## Sources
- Connacht Tribune, 21 April 1928, p. 3
```

`type`: farm, home, shop, bakery, workshop, shipyard, power, transport, school, church, sea, other. `side`: father or mother. After the position: `exact` or `approximate`. `label` and `picture` are optional.

## Pictures

`media/<branch>/index.json`, beside the files, a list:

```json
{"file": "advert-1952.jpg", "ahnentafel": [8, 9], "caption": "Advertisement for the boatyard, 1952.", "date": "1952", "creator": "", "source": "Family album, Rose Keane", "link": "", "rights": "The family's own picture", "shows": "document"}
```

- `shows`: `portrait` (used as the round face when only one person is listed), `person`, `family`, `place`, `ship`, `document`, `book`.
- `rights`: always filled in: "Public domain", "CC BY-SA 4.0, Name, Museum", "The family's own picture".
- `crop: [x, y, r]`: the face in a portrait. `face: false`: do not use as a face. `whole: true`: never crop (documents, wide groups).
- `private_only: true` or `sharing: "ask"`: left out by `build.py share`.
- A picture without `file` but with `link` is listed as a link. Save at most about 2,400 px on the long side. A face needs 180 px or more.

## Sailors

`data/sailors/<number>.json`, for anyone with a list of ships:

```json
{"source": "Seaman's book and crew lists", "ports": {"Galway": [-9.05, 53.27], "New York": [-74.0, 40.7]},
 "ships": [{"ship": "SS Example", "role": "stoker", "on": "1939-10-02", "from": "Galway", "off": "1942-05-01", "to": "New York"}],
 "war": [{"ship": "SS Example", "from": "New York", "to": "Galway", "departed": "1942-04-01", "arrived": "1942-04-16", "convoy": "HX 183", "note": "", "via": []}]}
```

Ports are `[longitude, latitude]` here and in figures. Everywhere else it is latitude first. Routes are drawn around land when the ready-made `searoute` package is installed (`pip install searoute`), otherwise as straight lines. `via` adds points in between.

## family.json

`site/content/family.json`:

| Key | What |
|---|---|
| `title`, `language`, `default`, `contact` | page title; a file in `site/language/`; `k` of who is in the middle by default; first name people can send things to |
| `people` | who can choose themselves: `{"k": "nora", "n": 1, "name": "Nora", "full": "...", "f": "portrait.jpg"}`. `n` is 1 for the middle person *and* siblings, 2 for the father, 3 for the mother |
| `parents`, `sides` | `{"father": "Thomas", "mother": "Ellen"}`, `{"father": "The Keanes", "mother": "The Walshes"}` |
| `areas` | buttons over the map, the home region first: `["Connemara", [[53.60, -10.3], [53.35, -9.6]]]` (two opposite corners) |
| `regions` | for the graphs: `{"name": "Galway", "places": ["Clifden", "Galway"]}`, two or three, matched against the last column in where-*.txt |
| `books` | `{"CH": {"t": "History of Clifden, vol. 2", "url": "https://.../page/{page}", "offset": 2}}`: `offset` is viewer page minus printed page |
| `single_book` | only when a branch rests on one unchecked book: `{"label": "Family book only", "name": "the family book", "sentence": "Found only in the family book", "about": "..."}` |
| `family_name_first` | `true` when names are written family name first, so that the site calls people by the last word |
| `living_dates` | `true` shows full birth dates of living people, for a site only they can open. `build.py share` never does |
| `questions` | questions to the family, 3–8: `{"n": 5, "x": "Which choir did she sing in?"}` |
| `top_pictures` | `{"8": "advert-1952.jpg"}`: wide picture at the top of a person's page |
| `other_places`, `events`, `same_names`, `card_order` | optional: a list under the map `{"place": "Boston", "text": "...", "n": 10}`, dated events in the life chart `[[1922, "Irish Free State"]]`, spellings counted as one name `{"Bridget": "Brigid"}`, order of story cards by title |

## Other files in site/content

**cards-*.md**, the story cards:

```
## The boat that went out twice
8, 9 | - | record | Connacht Tribune, 1952 | In April 1928 a new
He opened the boatyard in 1928, and people came from all of Connemara.
```

Line 2: people | name of a drawing you have made, `photo:file.jpg`, or `-` | `record`, `tradition` or `both` | source | the first words of the paragraph on the first person's page where the card opens.

**visuals-*.md** places drawings, pictures, maps and figures in a story without touching the text: `## 9`, then `words from the paragraph | drawing:garden | Caption`.

**links-*.txt** turns place names in the stories into links: `The boatyard | keane-boats` (id of a file in places/) or `Boston | 42.360, -71.058 | Boston | The city he sailed to`. Several spellings and inflected forms: separate with commas. Names are matched after a preposition from `before_place` in the language file. With `!` first they are matched as whole words anywhere.

**where-*.txt** puts people on the map from birth place, home or death place: `Clifden; Beach Road | Clifden ~ | 53.4890, -10.0210 | Galway`: words to look for; name, with ` ~` when approximate; position; region. After a line `= father` or `= mother` the words are looked for in the person's *name* on that side (farm names). More exact lines go first.

**journeys-*.json**, a list of journeys to follow on the map:

```json
[{"id": "michael", "t": "To Boston and back", "x": "From Galway to Boston", "p": [10], "a": 1905, "s": "red", "stops": [{"ll": [53.27, -9.05], "n": "Galway", "y": "1905", "t": "He goes on board."}, {"ll": [42.36, -71.05], "n": "Boston", "y": "1905", "t": "America at last.", "by": "sea"}]}]
```

`s` is `sea` (father's side) or `red` (mother's side). `by`: `sea` draws around land. `way` (a list of `[latitude, longitude]`) sets the route by hand.

**start.json**, the tour, a list:

```json
[{"t": "The boatyard", "f": "advert-1952.jpg", "x": "One or two sentences.", "go": [["#p-8", "About him"], ["#place-keane-boats", "The place"]], "p": 8}]
```

`f` is a picture file or the name of a drawing.

**known-*.json**, known relatives, a list:

```json
[{"n": "Name", "y": "1850–1920", "sex": "m", "k": "painter", "x": "Who it is, two sentences.", "c": "confirmed", "top": [32, 33], "a": ["Owen Keane, 1820–1890", "Name, 1850–1920"], "s": [["Dictionary of Irish Biography", "https://example.org"]], "f": "", "fk": ""}]
```

`top` is the shared ancestor or couple in our tree, `a` the line from their child down to the known person. Our own line is worked out. `f` picture, `fk` its credit.

**figures-*.json**, small maps and figures:

```json
{"maps": {"road": {"lines": [{"points": [[-10.02, 53.49], [-9.05, 53.27]], "side": "mother"}], "places": [[-10.02, 53.49, "Clifden", "r"], [-9.05, 53.27, "Galway", "r"]], "text": "From Clifden to Galway"}},
 "figures": {"rent": {"type": "bars", "rows": [["Keane", 120, "father"], ["The neighbour", 60, "mother"]]}}}
```

Types: `bars` (name, value, side), `tiles` (big text, value, small text, red?), `chain` (steps in a row: name, text, broken?).

**map.json**, the map pictures: see design.md. **work-words.txt**: phrases in the site's language that belong in leads/, one per line, for `check.py`.
