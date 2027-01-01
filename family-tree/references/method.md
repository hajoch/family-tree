# Research method

## Order that works

1. **Skeleton before depth.** Five generations of names, dates and places show which parishes, books and newspapers matter.
2. **Whole households, never lone names.** Siblings prove the parents, and have stories too.
3. **Then the life** of each of the nearest 14 people: school, work, homes, war, clubs, business, round birthdays, obituary, grave.

## When is a link confirmed?

| Label | Requires |
|---|---|
| `confirmed` | A source from the time names the parent (birth or baptism record, probate, census household, deed) and at least two identifiers agree. Or the family knows it at first hand. |
| `probable` | Name, place and age fit and no rival was found, but no document says it outright. A local history that cites its sources is usually here or better. |
| `book` | Stands only in one compiled book or tree that could not be checked. |
| `guess` | A working theory. Dashed on the site. |

Strengthen the weak links *nearest* the middle first, since they carry everybody behind them.

**Identifiers:** full name, exact birth date, parents, spouse, home, occupation, siblings, godparents or witnesses. A name plus a rough age is one identifier, not two.

## Traps that cost time

- **Namesakes.** Two people with the same name in one parish is the normal case. Before you attach a newspaper item, a ship or a photo, search the name in the census for the whole district. Write the rival in `leads/clues-*.md` so the next thread does not fall in too.
- **Search hits.** The words may stand in different notices on the same page. Read the page, and look at the scan when a date matters.
- **Page numbers.** The page in the viewer is not the printed page. Cite the printed one.
- **The exciting version.** The ship "must have been" the famous one. If no source places the person there, leave it out.
- **Copied trees.** Online trees are clues, never the source. Ten that agree have usually copied one.
- **Royal lines.** Require a sourced article, and label the link by its worst step.

## The ladder for a stuck line

Log each step with the years covered.

1. Other spellings and wildcards. First name + birth year + place. The place without a name.
2. The household before and after, neighbouring districts, moves in and out.
3. The siblings' baptisms, marriages, deaths and probate.
4. Godparents and witnesses.
5. Marriage and death records.
6. Probate of parents, grandparents, unmarried siblings and childless uncles.
7. Land, tax and notary records.
8. Local and farm histories, for the place, its neighbours *and* the spouse's place.
9. Military, court, school, guild, passport, poor relief and passenger records.
10. Local history societies and genealogy groups. Draft the question, and let the user post it.

## Logging

- Line ends up to generation 7: `leads/ends-<branch>.md`, one line each, format in the file.
- Doubts and rivals: `leads/clues-<branch>.md`. Things only on paper or behind a person: `leads/waiting.md`.
- Never on the pages the family reads.

**Siblings.** For generations 2–5 list all children of each couple in `data/children-<branch>.json`.

**Known people.** Include only somebody the family has heard of or would be glad to hear about, with a documented line. Show the shared ancestors and the weakest link.

## Sensitive finds

State a cause of death only when a source gives it. Births outside marriage, adoption, slavery, bankruptcy, imprisonment, membership or posts under an occupation or dictatorship: check twice, ask the user before it goes on a page, write it neutrally with its source, and never put it on a story card. If DNA or a record contradicts what the family believes about a living person's parents, tell the user privately first.
