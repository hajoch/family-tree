# The site: design and maps

Contents: The look · The pages · Build and look · Maps · Drawings

The template in `site/` is the finished design after many rounds with a real family. Fill it with content. Do not redesign it or write a page from scratch: the point is that it already works on a phone, a tablet and a big screen, in light and dark. Change the code only for a real fault or an explicit wish.

## The look

- Warm paper `#fbf8f2`, ink `#1b2734`. Dark mode is deep blue-grey with cream text.
- One colour for each grandparent's family through the whole site: slate blue (father's father), olive (father's mother), ochre (mother's father), terracotta (mother's mother). The father's side as a whole is blue, the mother's terracotta. No other accent colours.
- Playfair Display for headings and numbers, Hanken Grotesk for text, 17 px. For a script these fonts lack, change them in index.html and style.css to a matching pair (Noto Serif and Noto Sans).
- Certainty is always visible: filled = confirmed, pale = probable, dashed = guess or one book only.
- Calm: one main thing per screen, much air, real photos first.

## The pages

| Page | What it does | Needs |
|---|---|---|
| Who are you? | The reader chooses who they are the first time. The whole site then says "your great-grandfather" from their place. A link ending in `#nora` chooses for them | `people` in family.json |
| Tree | Half-circle fan, one more or one less generation, both sides or one, card for the person tapped | people |
| Stories | Story cards, big-screen mode for a family evening, highlighted people | cards |
| Start here | Tour of about ten cards to swipe | start |
| People | Everyone by generation, with search and filter | people |
| Person | Photo or fan, close family as a row of faces, facts, line down to the reader with life bars, the story with pictures and numbered sources, siblings | ancestors, children, media |
| Map | Faces and places on a map, time slider, journeys, area buttons | where, places, map, journeys |
| Place | A farm or shop: story, timeline, numbers, people | places |
| Photos | By decade, with filters and credit | media |
| Graphs | Lives side by side, names, regions, ages | people with years |
| Known | Known relatives with the line drawn | known |
| How sure? | How sure each branch is and which links to strengthen | confidence |
| Do you remember? | How to comment, and our questions | questions, contact |

Pages without content show a short friendly line, so the site can be published from the first day.

## Build and look

```
cd site
python3 build.py            # writes dist/, and WARNING lines: fix them all
node look.mjs /tmp/look     # checks every page, saves contact sheets for phone, tablet and desktop
node look.mjs /tmp/look --dark --viewer nora --widths 390
node look.mjs /tmp/look --pages p-8,p-9,place-keane-boats
```

Needs Python 3.9 or newer with Pillow, `searoute` if there are journeys by sea, Node 22 and Chrome or Chromium. Look at the contact sheets yourself before you publish: the check finds broken things, not ugly things. Look for headings that break badly, faces cut off (use `crop`), empty holes, map labels on top of each other, a drawing that contradicts the text. Without a browser, publish privately and look there.

## Maps

Use an existing map. Never draw one. Published Claude pages cannot load tiles from other sites, so `maps.py` fetches the few pictures needed and the site carries them. Until then the map is a plain sheet and everything else works.

**Choose a service** that is free, needs no key, and allows its map to be saved and shown with credit. Check its terms, since they change:

- **Close up:** the national mapping agency of the country. Search "<country> national mapping agency WMTS open data". Many have open topographic tiles in web mercator (EPSG:3857), for example Kartverket in Norway, swisstopo, basemap.at, basemap.de, IGN in France, PDOK in the Netherlands, USGS in the United States. A calm or grey variant suits the site best.
- **World and countries:** NASA GIBS (Blue Marble with relief) is open for all use, or Natural Earth.
- **Not** `tile.openstreetmap.org`: its rules forbid fetching ahead and offline use.
- **An old map** of the home place, from a map library, is often the best close-up of all. Crop it to a known box and use `picture`.

**Write `content/map.json`,** test one small frame, and then run `python3 maps.py`:

```json
{"services": {"nasa": {"tiles": "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg", "max_zoom": 8, "credit": "NASA"},
              "national": {"tiles": "https://.../{z}/{x}/{y}.png", "max_zoom": 17, "credit": "© The agency"}},
 "frames": {"world": {"box": [-179.9, -56, 179.9, 76], "service": "nasa"},
            "connemara": {"box": [-10.4, 53.2, -9.0, 53.7], "service": "national"}}}
```

A box is west, south, east, north. Watch the order of `{z}/{y}/{x}`. If the service stops at the border or the coast, the missing part is left plain. Four levels make the zoom feel right: the world; the home region (2–3 degrees wide); each district that matters (0.3–0.5); the farms or streets in the stories (0.03–0.05). Ten to fifteen frames are enough, at 0.3–0.8 MB each. Put `areas` on the same places.

If the host is blocked where you work, ask the user to allow it, or to save a picture of the map, and use `picture`.

Find positions on the agency's map or from the user's pin. Write `exact` only when the very spot is known.

## Drawings

Stories without a photo can get a drawing in one fixed style: see [drawings.md](drawings.md).
