# Research method

Contents: Order that works · When is a link confirmed? · Common traps · The ladder for a stuck line · Logging · Sensitive finds

## Order that works

1. **Family knowledge**, then the newest open census or population register and backwards, then birth, baptism and marriage records to prove each link, then local and family histories to go far back quickly, then newspapers for the life.
2. **Skeleton before depth.** Five generations of names, dates and places tell you which parishes, books and newspapers matter. Then go deep on the near ones.
3. **Whole households, never lone names.** Read everybody at the address: siblings, lodgers, the old couple in the back room. Siblings prove the parents, and they have stories too.
4. **Then the life.** For each of the nearest 14 people: birth, school, religious ceremonies, move, work, marriage, homes, children, war, clubs, business, round birthdays, death, obituary, grave.

## When is a link confirmed?

| Label | Requires |
|---|---|
| `confirmed` | A source from the time names the parent (birth or baptism record, probate, census household, deed) and at least two identifiers agree. Or the family knows it at first hand. |
| `probable` | Name, place and age fit and no rival was found, but no document says it outright. A local history that cites its sources is usually here or better. |
| `book` | Stands only in one compiled book or tree that could not be checked. |
| `guess` | A working theory. Dashed on the site. |

A line is no surer than its weakest link. Find sources for the weak links *nearest* the middle first, since they carry everybody behind them.

**Identifiers:** full name, exact birth date, parents, spouse, home, occupation, siblings, godparents or witnesses. A name plus a rough age is one identifier, not two.

## Common traps

- **Namesakes.** Two people with the same name in one parish is the normal case. Before you attach a newspaper item, a ship or a photo to a person, look for the rival: search the name in the census for the whole district. Write the rival in `leads/clues-*.md` so the next thread does not fall in too.
- **A search hit is not evidence.** It shows that the words stand somewhere on the page, perhaps in different notices. Read the page.
- **Transcriptions and OCR lie.** 1 and 7, 3 and 8, u and n. Look at the image when a date matters.
- **Surnames are not always fixed.** They may be patronymics, farm names, translated at the border, or respelt by each clerk. Learn the naming rules of the place before you search.
- **Borders and place names move.** One village can have had three countries and three names, with the records in the archive of any of them. Search by the name used that year.
- **Calendars.** Julian and Gregorian, church feasts, Jewish, Islamic, Japanese era years, and ages counted from one. Copy what it says and convert beside it.
- **Reused names.** When a child died, the next one often got the name. Check deaths before you choose the birth.
- **Page numbers.** The page in the viewer is not the printed page. Cite the printed one.
- **The exciting version.** The ship "must have been" the famous one. If no source places the person there, leave it out or say who guesses.
- **Copied trees.** Online trees are clues to search from, never the source. Ten that agree have usually copied one.
- **Royal lines.** Links into medieval nobility are nearly always wishful. Require a sourced article, and label the link by its worst step.

## The ladder for a stuck line

Try these in turn, and log each with the years covered. Four kinds must be tried before an end in generations 1–7 is closed.

1. Other spellings, wildcards, other alphabets and transliterations. Only first name + birth year + place. Only the place, without a name.
2. The household before and after: next census, neighbouring district, records of moving in and out.
3. The siblings: their baptisms, marriages, deaths and probate may name the parents.
4. Godparents and witnesses: the same aunts and uncles return at every ceremony.
5. Marriage and death records, which often give parents, birthplace and age.
6. Probate and wills of parents, grandparents, unmarried siblings and childless uncles: they list heirs and where they live.
7. Land: deeds, leases, tax rolls, valuations, notaries.
8. Local and farm histories, for the place, its neighbours *and* the spouse's place. Read the index.
9. Military, court, school, guild, passport, naturalisation, poor relief and passenger records.
10. People: the local history society, regional forums and genealogy groups. Draft the question, and let the user post it.

## Logging

- Line ends up to generation 7: `leads/ends-<branch>.md`, one line each, format in the file.
- Doubts and rivals: `leads/clues-<branch>.md`. Things only on paper or behind a person: `leads/waiting.md`.
- Never on the pages the family reads. A page tells what we know and does not apologise for what we did not find.

**Siblings.** For generations 2–5 list all children of each couple in `data/children-<branch>.json`. They make the family recognisable to cousins, they prove links, and they are cheap to find while the register is open.

**Known people.** Include only somebody the family has heard of or would be glad to hear about, with a documented line. Show the shared ancestors and the weakest link.

## Sensitive finds

State a cause of death only when a source gives it. Births outside marriage, adoption, slavery, bankruptcy, imprisonment, membership or posts under an occupation or dictatorship: check twice, ask the user before it goes on a page, write it neutrally with its source, and never put it on a story card. If DNA or a record contradicts what the family believes about a living person's parents, tell the user privately first.
