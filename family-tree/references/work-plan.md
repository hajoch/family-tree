# Work plan, threads and cost

Contents: Why the work is split · Rules that keep it cheap · Phases · Brief for a thread

## Why the work is split

This method comes from a real tree of about 1,000 ancestors. It cost several times what it should have, and most of that was *context*: a few long conversations that grew huge and re-read everything at every step. One small message to a large thread that had been idle for an hour cost as much as a whole small job.

So: **many short threads that end, and files that carry the knowledge between them.** Nothing of value may exist only in a conversation.

## Rules that keep it cheap

- **One job, one thread, then stop.** A job is one grandparent's branch in one band of generations, or one kind of work. Stop at roughly 100,000 tokens or when the brief is done. If work remains, write what is left in `leads/` and let a new thread take it.
- **Never wake an old thread for a small thing.** A corrected date or a new picture goes to a new thread with a three-line brief.
- **Look up, do not print.** Use `python3 site/check.py --find 23`, `--branch 4` and `grep`. Never print a whole people file, census page or newspaper page when ten lines will do.
- **Write as you go.** Save after every person or source. A thread that dies should lose minutes.
- **Own your files.** Each thread writes only files with its own ending (`people-mother.json`, `cards-mother.md`). The build joins them.
- **Batch the site.** Research threads do not build or publish. One site thread does it at the milestones below.
- **No status messages without news.** No scheduled checks unless asked.
- **One language on the site.** A translated copy doubles the work of every later change.
- **Pictures cost.** Look at one contact sheet, not twenty screenshots. Crop a scan to the lines you need.

If you cannot start threads yourself, say which ones to open and give the ready-made brief for each. Without threads, do the jobs one after another, in a new conversation for each, with the same files. Use subagents only if the user has agreed to them.

## Phases

| # | Thread | Brief in one line | Done when |
|---|---|---|---|
| 0 | **Main**, stays small | Questions, folder, briefs, decisions, job list in START.md. No research. | whole project |
| 1 | **Country guide**, 1 short thread per country | Finds the archives as in sources.md, writes `guides/country-<code>.md`. | the first-stop table is filled in and each link opened |
| 2 | **Skeleton**, 1 thread | From the answers to generation 5 (32 people), as far as easy sources go. Names, dates, places, one source each. No stories. | generations 1–4 complete or logged |
| 3 | **Early site**, 1 short thread | Builds and publishes the skeleton so the family can correct it. | link sent |
| 4 | **Near family**, 1 per grandparent | The grandparent, their parents and grandparents, all siblings. Newspapers, address books, war, sea, firms, pictures. This is what the family will read. | `check.py --branch 4` shows nothing missing in near family |
| 5 | **Old lines**, 1 per great-grandparent | Everything from generation 5 back. | every line end up to generation 7 logged |
| 6 | **Closed archives**, 1 per access session | Works through `leads/reading-list.md` in the user's browser. | list read, finds written in files |
| 7 | **Pictures**, 1–2 | Finds, credits and indexes pictures of near family and places. | `media/<branch>/index.json` complete |
| 8 | **Stories**, 2–4 | Writes pages, cards, places and tour from the facts in the files. | word counts in `check.py` met |
| 9 | **Map and drawings**, 1 | Coordinates, map pictures, journeys, drawings for the best stories without a photo. | no place warnings in the build |
| 10 | **Site**, 1 | Builds, checks on phone and desktop, publishes. | definition of done in SKILL.md |
| 11 | **Fresh eyes**, 1 | Opens the site as a relative and checks 20 random claims against their sources. | errors fixed or listed |

Phases 4 and 5 can overlap. Two or three threads at once is a good pace, but only one at a time in the user's browser: archives block whoever hurries. Build the site after 2, 4, 8 and at the end.

## Brief for a thread

The new thread has read nothing, so the brief replaces the history. Under a page:

```
Job: <one sentence, e.g. "Near family behind the father's mother (no. 5): 5, 10, 11, 20–23 and all siblings">
Folder: <path>. Read START.md there first, then method.md, the country guide and data-format.md in guides/
Write only: data/people-5.json, data/children-5.json, ancestors/<no.>, leads/*-5.md, media/5/
We know: <the family's own words that matter here, 5–10 lines>
We wonder: <3–5 concrete questions, most wanted first>
Namesakes: <known traps>
Done when: python3 site/check.py --branch 5 shows nothing missing in near family, and every line end stands in leads/ends-5.md
Be persistent: at least four kinds of sources before anything is closed. Do not ask for permission to go on. Ask only what a person must answer.
At the end: write what is left in leads/, and answer with the most important finds in five sentences.
```

How long to go on is in "Be persistent" in SKILL.md. Copy the lines that matter into the brief, because the thread may not have the skill.
