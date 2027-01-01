---
name: family-tree
description: Researches a family's ancestors in any country and publishes them as a polished private family website with a fan chart, person pages, stories, photos and map, every claim traced to a source. Includes a guide to Norwegian sources. Use when someone wants to research ancestors, genealogy or family history, make a family tree, pedigree or family book, find out where their family came from, trace a grandparent, farm, village or emigrant, or continue, fix, translate or publish such a tree, also for only one person or one branch.
license: MIT, see LICENSE.txt
---

# Family tree

The result has two parts: **files with sourced facts** and **a finished website** made from the template in `assets/template/site/`. It is read by relatives, often on a phone.

Write to the user, and on the site, in the family's language. File names, field names and briefs stay in English. For a small job (one person, one branch, one fix), use only the parts that fit it.

## Read when you need it

| File | When |
|---|---|
| [work-plan.md](references/work-plan.md) | Before planning or starting threads. Phases, briefs, cost |
| [method.md](references/method.md) | Before any research. Certainty labels, namesakes, the ladder for stuck lines |
| [sources.md](references/sources.md) | Before the first search in a country. Making a country guide, newspapers, closed archives |
| [norway.md](references/norway.md) | When any line leads to Norway |
| [data-format.md](references/data-format.md) | Before writing any data file |
| [writing.md](references/writing.md) | Before writing text for the site |
| [design.md](references/design.md) | For building the site and the map |
| [drawings.md](references/drawings.md) | When a story needs a drawing |
| [language.md](references/language.md) | When the site is not in English or Norwegian |
| [publishing.md](references/publishing.md) | Before publishing or inviting |

## The whole course

Copy this list into your progress checklist:

- [ ] **1. Ask first**, as in "Opening questions" below.
- [ ] **2. Set up the folder** when you have the names of the person and the parents:

  ```bash
  python3 <skill>/scripts/new_tree.py <project folder> --person "Full Name" --father "Full Name" --mother "Full Name" --language en
  ```

  Leave out a parent nobody knows. Add `--family-name-first` for names written that way.

  In a claude.ai project, use a folder in the shared project files, so every thread reaches it. The script copies the site, the check script and these guides (`guides/`), and writes `START.md`, which every later thread reads first.
- [ ] **3. Learn the country.** Write a country guide as in sources.md, unless there is one.
- [ ] **4. Skeleton.** Up to generation 5, one source per person, no stories yet.
- [ ] **5. Publish early.** Build, publish privately, send the link, and ask the user to look for errors in the near family.
- [ ] **6. Go deep in many small jobs** as in work-plan.md: near family per grandparent, old lines per great-grandparent, closed archives, pictures, stories, map. Each gets a brief, writes only its own files, and ends.
- [ ] **7. Write, draw, build, check, fix, build again**, until `check.py`, `build.py` and `look.mjs` are clean.
- [ ] **8. Fresh eyes.** A last thread checks random claims against their sources.
- [ ] **9. Publish** and go through the list before inviting with the user.

## Opening questions

One short message. Skip what the user has already said, and start as soon as the grandparents can be placed.

1. Names, and rough years and places of birth, for the person in the middle, the parents and the grandparents, with maiden names. Any older names they have heard.
2. Where the family lived: village, farm or address.
3. What they worked with, with the name of any shop, firm or ship.
4. Stories told in the family: war, sea, emigration, someone known.

Say that rough answers and "I don't know" are fine. Ask anything else only when a find or a record needs it, with the fact or picture in the question. Write answers word for word in `answers.md`, with who said it and when: that is a source.

## Be persistent

- Work until `python3 site/check.py` has nothing left for your job, or each remaining line is logged with what was tried.
- Try at least four kinds of sources from the ladder in method.md before you close a line in generations 1–7. Then go on to the next one without asking.
- After those, stop with a person when three more kinds of sources in a row give nothing, and log it.
- Pass over the nearest 14 people several times. The good stories come from the third search, not the first.
- Ask the user only for what a person must remember or recognise, logins, payment, sensitive matters, and anything sent outside. Meanwhile, work on something else.
- Report finds, not effort.

## Rules that hold everywhere

- **No claim without a source.** Family memory counts when it is credited as memory. A search hit does not count until the page is read.
- **Two identifiers before a link or a newspaper item is attached to a person.** Look for the namesake first.
- **Show certainty** with the four labels, and never round up. An honest gap is better than a wrong ancestor.
- **Do not get round access checks.** The user logs in and passes them in their own browser.
- **Living people:** year of birth at most, no addresses or health, and only with their consent. Send nothing about them to outside services beyond the searches themselves.
- **Pages tell what we know.** Doubts, dead ends and to-dos live in `leads/`.
- **Keep threads short and knowledge in files.** Long conversations are by far the largest cost in this work.

## Definition of done

Tell the user it is finished only when all of these hold. Otherwise say plainly what is missing.

1. Generations 1–4 complete, or each gap logged. Generation 5 at least 90 % found, where the country's records allow it.
2. `python3 site/check.py --done` passes: near family has sources, stories, siblings and pictures, or the gap is accepted in `leads/accepted.md` with where it was searched.
3. 10–30 story cards spread over all four grandparents, a tour of about ten, 5–20 places, and a journey if anybody travelled.
4. The home regions and main places have map pictures from an existing map service, and at least 80 % of the people are on the map.
5. The best stories have a photo, or a drawing in the style in drawings.md.
6. `build.py` gives no warnings, `look.mjs` finds no problems, and you have looked at the contact sheets for phone, tablet and desktop, light and dark.
7. A fresh thread has checked 20 random claims against their sources.
8. The list before inviting in publishing.md is done with the user.
9. `leads/waiting.md` holds what only people or paper archives can answer, with finished letters and questions.

## Setup

- The site needs Python 3.9+ with Pillow, and `searoute` for journeys by sea. `look.mjs` needs Node 22 and Chrome or Chromium. Run the scripts with `--help` instead of reading them.
- In a single chat without threads, do one job per conversation and rely on the files.
