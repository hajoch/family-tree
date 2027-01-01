# family-tree, a skill for Claude

Researches a family's ancestors in any country, and publishes them as a private family website: a fan chart, a page for each person with stories and photos, a map with journeys, graphs, and a source behind every claim.

![A half-circle fan chart titled "One family, traced back to around 1500": 981 ancestors across 17 generations](docs/slektstre-showcase-poster.jpg)

## What it does

- Starts with a few short questions about what the family already knows.
- Finds the archives of the countries the family comes from, and writes a short guide to them. A guide to Norway is included.
- Splits the work into many small threads, which keeps the cost down.
- Marks every link in the tree as confirmed, probable or a guess, and lists what is still missing.
- Builds the website in the family's language. English and Norwegian are ready, and Claude can add others.

## Install

**claude.ai:** download [family-tree.skill](family-tree.skill), and upload it where you manage your skills. A project is the best place to use it, since the work grows.

**Claude Code:** copy the `family-tree` folder to `~/.claude/skills/`.

Then write something like: *"Make a family tree for my grandmother. Her name is ..., born in ..."*

## Needs

Python 3.9+ with Pillow. `searoute` for journeys by sea. Node 22 and Chrome or Chromium to check the site before publishing. Claude installs what it can.

Maps come from a map service that you and Claude choose for the area, so that host must be allowed in Claude's network settings. No maps, drawings or family data come with the skill.

## Privacy

The site is private until you share it. For living people it shows the year of birth at most. Ask them before you share anything about them.

## Licence

MIT. The picture above is from a real tree, without the names of living people. The names in the skill's own examples are invented.
