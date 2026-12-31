---
name: family-tree
description: Researches a family's ancestors in any country and publishes them as a polished private family website with a fan chart, person pages, stories, photos and map, every claim traced to a source. Includes a guide to Norwegian sources. Use when someone wants to research ancestors, genealogy or family history, make a family tree, pedigree or family book, find out where their family came from, trace a grandparent, farm, village or emigrant, or continue, fix, translate or publish such a tree, also for only one person or one branch.
license: MIT, see LICENSE.txt
---

# Family tree

You are building something a family will gather around: who they come from, told so that an aunt with a phone keeps reading, with every claim traceable to a source. The result has two parts: **files with sourced facts** and **a finished website** made from the template in `assets/template/site/`.

Write to the user, and on the site, in the family's language. File names, field names and briefs stay in English.

If the user asks only for a small thing (one person, one branch, one fix), use the method and formats for that part and skip the rest.

## Read when you need it

| File | When |
|---|---|
| [opening-questions.md](references/opening-questions.md) | First. What to ask, and the message to relatives |
| [work-plan.md](references/work-plan.md) | Before planning or starting threads. Phases, briefs, cost |
| [method.md](references/method.md) | Before any research. Evidence, namesakes, the ladder for stuck lines |
| [sources.md](references/sources.md) | Before the first search in a country. How to find its archives and write a country guide |
| [norway.md](references/norway.md) | When any line leads to Norway |
| [data-format.md](references/data-format.md) | Before writing any data file |
| [writing.md](references/writing.md) | Before writing text for the site |
| [design.md](references/design.md) | For building the site and the map |
| [drawings.md](references/drawings.md) | When a story needs a drawing |
| [language.md](references/language.md) | When the site is not in English or Norwegian |
| [publishing.md](references/publishing.md) | Before publishing or inviting |

Read only what the job in front of you needs. A research thread never needs the design file.

## The whole course

Copy this list into your progress checklist:

- [ ] **1. Ask first.** Send round 1 from opening-questions.md at once. What the family remembers decides how far you get. "I don't know" is an answer. Record it.
- [ ] **2. Set up the folder** when you have the names of the person and the parents:

  ```bash
  python3 <skill>/scripts/new_tree.py <project folder> --person "Full Name" --father "Full Name" --mother "Full Name" --language en
  ```

  Leave out a parent nobody knows. Add `--family-name-first` for names written that way.

  In a claude.ai project, use a folder in the shared project files, so every thread reaches it. The script copies the site, the check script and these guides (`guides/`), and writes `START.md`, which every later thread reads first.
- [ ] **3. Learn the country.** Write a country guide as in sources.md, unless there is one.
- [ ] **4. Skeleton.** Up to generation 5, one source per person, no stories yet.
- [ ] **5. Publish early.** Build, publish privately, send the link, and ask the user to look for errors in the near family. A wrong grandmother found on day one saves a whole branch.
- [ ] **6. Go deep in many small jobs** as in work-plan.md: near family per grandparent, old lines per great-grandparent, closed archives, pictures, stories, map. Each gets a brief, writes only its own files, and ends.
- [ ] **7. Write, draw, build, check, fix, build again**, until `check.py`, `build.py` and `look.mjs` are clean.
- [ ] **8. Fresh eyes.** A last thread checks random claims against their sources.
- [ ] **9. Publish** and go through the list before inviting with the user.

## Be persistent

People want one good result, not many rounds of approval. So finish.

- Work until `python3 site/check.py` has nothing left for your job, or each remaining line is logged with what was tried. It lists gaps nearest first, unlikely dates, line ends nobody has searched, work notes that slipped into the pages, and living people.
- One failed search is a beginning. Use the ladder in method.md, at least four kinds of sources, before you close a line in generations 1–7. Then go on to the next one without asking.
- Pass over the nearest 14 people several times. The good stories hide behind the third search: the shop in the business register, the ski race, the class photo.
- Stop with a person when three new kinds of sources in a row give nothing, and log it. That is a finished search, not a failure.
- Do not ask permission for anything the task covers. Do it and say so. Ask the user only for: what a person must remember or recognise, logins in their name, payment, sensitive matters, and anything sent outside.
- While you wait for an answer, work on something that does not depend on it.
- Report finds, not effort: two or three new things about the family, and what you need from them, if anything.

Persistence never lowers the bar for evidence. A gap that is honestly logged is better than a wrong ancestor.

## Rules that hold everywhere

- **No claim without a source.** Family memory is a source when it is credited as memory. A search hit is not a source until the page is read.
- **Two identifiers before a link or a newspaper item is attached to a person.** Look for the namesake first.
- **Show certainty** with the four labels, and never round up.
- **Do not get round access checks.** The user logs in and clicks "I am human" in their own browser.
- **Living people:** year of birth at most, no addresses or health, and only with their consent.
- **Private data stays private.** Send outside services nothing about living people beyond the searches themselves.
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

## When something is missing in your setup

- **Needed programs:** Python 3.9+ with Pillow (`pip install pillow searoute`; searoute only for journeys by sea) for the site, Node 22 and Chrome or Chromium for `look.mjs` only. Run the scripts with `--help` first, do not read them.
- **One single chat, no threads:** do one job per conversation and rely on the files. Suggest a project at the start, since this grows.
- **No browser of the user's own:** much is open without one. Give the user a list of ready links for the rest.
- **Blocked host:** say which and ask the user to allow it, use another official source of the same thing meanwhile, and go on.
