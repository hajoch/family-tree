# Norway

Contents: [First stop](#first-stop-by-question) · [Names and farms](#names-and-farms) · [Digitalarkivet](#digitalarkivet) · [Closed periods](#closed-periods) · [After 1920](#after-1920) · [National Library](#the-national-library-nbno) · [Farms](#farms-and-places) · [Sea and war](#sea-and-war) · [Work](#work-and-firms) · [Emigrants](#emigrants) · [Pictures](#pictures) · [Words](#words-to-know)

## First stop by question

| You want | Look in |
|---|---|
| parents of someone born before 1920 | census 1910, 1900 or 1891 household, then baptism |
| birth date of someone born after 1920 | grave, Døde 1951–2014, newspaper birthdays, school yearbooks, family |
| death date | Døde 1951–2014, gravminner, obituary in the local newspaper |
| heirs, all siblings | skifte (probate) |
| farm history back to 1600 | bygdebok, matrikkel, manntall |
| work | census, address book, business announcements, trade yearbooks |
| what they were like | birthday notices, obituary, club reports, the family |
| a ship | sjohistorie.no, skipshistorie.net, krigsseilerregisteret.no, shipping columns in the local paper |

## Names and farms

- Fixed surnames became law in 1923. Before that: first name + patronymic (Olsen, Olsson, Olsdatter, Olsdtr.) + the farm where they lived. **The farm name is an address:** it changes when people move, so the same person may be Olsen, Haugen and Lid. A woman keeps her patronymic when she marries.
- The first son was often named after the father's father, the second after the mother's father, and girls the same way. It is a hint, not a proof.
- Try spellings: Gunhild/Gunnild, Kristen/Christen, aa/å, ch/k, w/v, -sen/-son/-søn, and farms written as they sound.
- The same name twice in one parish is normal. Tell people apart by farm, birth date and spouse.

## Digitalarkivet

digitalarkivet.no is free, with a permanent id for each person and page. Cite it. The National Archives is now called **Nasjonalarkivet** (before: Arkivverket, Riksarkivet).

- **Censuses with names:** 1801, 1865, 1875, 1885 (towns), 1891, 1900, 1910, 1920. Some are scans only, so browse the pages. 1801 has ages; 1910 has birth dates.
- **Older lists:** manntall 1663–1666 (men and boys, rural) and 1701 (lost for much of the south and east), koppskatt 1645, matrikkel 1647, 1723, 1838, 1886.
- **Church books:** baptised, confirmed, married, buried, moved in and out. There are two, ministerialbok and klokkerbok: when one is missing or illegible, try the other. Confirmation gives parents and birth date from about 1814. Search transcriptions first, then read the scan.
- **Also:** skifte, pantebøker (deeds), emigration protocols from the ports, military rolls, crew lists, school and poor relief records, fire insurance.
- **Search:** first name + birth year ± 2 + municipality, without the surname. Use `*`. Then sort by place.

## Closed periods

They move every year, so check. Baptisms are closed about 100 years, marriages 60, censuses 100, adoption 100, deaths about 80 when the cause is written, health and court records 80. Relatives can apply for records about their own dead: put the letter in `leads/waiting.md`.

## After 1920

- **Døde 1951–2014** (Digitalarkivet): almost everybody who died in those years, with birth date and residence. The best tool for grandparents and great-grandparents. Search on the birth date.
- **Graves:** Slekt og Data's Gravminner, begravdeinorge.no. Neighbouring graves often hold family.
- **Newspapers:** 50, 60, 70, 75 and 80 year birthdays come with a small biography. Death notices list the family in order.
- **Books at nb.no:** address books (follow a household year by year), telephone books, tax lists, "Studentene fra 19xx", trade directories, club, bank and company histories, school yearbooks.

## The National Library (nb.no)

Nearly all Norwegian books, newspapers and magazines, searchable word by word. After 1880 it often gives more than all other sources together.

**Search without opening anything.** Works from anywhere and shows where the words are:

- `https://api.nb.no/catalog/v1/items?q=<words>&searchType=FULL_TEXT_SEARCH&size=50`, with `filter=mediatype:aviser` (or `bøker`, `tidsskrift`), `filter=date:[19480101 TO 19481231]`, `sort=date,asc`.
- Inside one item: `https://api.nb.no/catalog/v1/items/<id>/contentfragments?q=<words>`.
- Try `"Knut Lidtun"`, `"K. Lidtun"`, `"Lidtun, Knut"`, `"fru Lidtun"`, `"Lidtuns Snekkerverksted"`.
- `?page=` in a link counts scanned pages from 0, so it is usually one or two more than the printed number. Check once per book and write it as `offset` in family.json. Cite the printed page.
- Many books have nearly the same title. Check volume, year and author.

**Reading.** Some items are open to all, many books open only from a Norwegian address, and newer newspapers need *utvidet tilgang* (extended access):

- The user applies at https://www.nb.no/applications/access with ID-porten (BankID or MinID). Purpose: research and documentation. Genealogy counts. Only the user can do it.
- Applications are handled in opening hours, often from about 10 on working days. A grant lasts **about 8 hours**. So have `leads/reading-list.md` ready first: 40 to 80 items is a good day. Ask the user to apply in the morning, keep the computer awake and leave that Chrome window alone.
- Read in one tab, one thread, a page every 10–20 seconds. "Close the browser and retry again" means too fast: stop some minutes and go on with one tab.
- In books, read the index (register) first, then the pages it names and those around them. Log each item as read, also when it held nothing.

## Farms and places

- **Bygdebøker**, farm and family histories for nearly every rural municipality, mostly at nb.no. The most productive source before 1800. Read the preface for abbreviations. The farm's page gives holders and children, with numbers that lead to the next farm.
- lokalhistoriewiki.no, historielag pages and yearbooks. O. Rygh, *Norske Gaardnavne*, for old spellings.
- norgeskart.no for positions, historical maps from Kartverket for vanished farms, norgeibilder.no for old aerial photos.

## Sea and war

- krigsseilerregisteret.no: Norwegian sailors 1939–1945, ship by ship. warsailors.com: ships and convoys, in English.
- The shipping columns in the local newspaper tell which port a ship was in, week by week. With a seaman's book (sjøfartsbok) or crew list they give a voyage.
- *Våre falne* (nb.no) and fanger.no for the dead and the prisoners 1940–1945. Service records (rulleblad) and the post-war trials (landssvik): Nasjonalarkivet, by application. Ask the user before touching the trials.

## Work and firms

- *Norsk Kunngjørelsestidende* (nb.no): firms founded, changed and bankrupt, with owner and address. *Norges Handels-Kalender* and local "Næringsliv i ..." books. Patentstyret and Espacenet for inventions.

## Emigrants

- Emigration protocols (Digitalarkivet), then Ellis Island, US censuses, Find a Grave, the Norwegian American Genealogical Center. Norwegian-American newspapers at Chronicling America and nb.no.
- Olsen from Haugen becomes Haugen, Hogan or Olson. Search by birth date and parish. The 1910 census in Norway asks about stays in America, so look for those who came home.

## Pictures

digitaltmuseum.no, county photo archives, Marcus (University of Bergen), Widerøe's aerial photos of farms (often in local libraries), bygdebøker, school and club books.

**Map service:** Kartverket's open topographic tiles, credit "© Kartverket".

## Words to know

husmann (cotter) · føderåd, kår (the old couple's pension from the farm) · skifte (probate) · lagrettemann (juror) · bruker (holder of a farm) · bygsel (lease) · fadder (godparent) · ektefødt, uekte (born in, outside marriage) · tjener, dreng, taus (servants) · losjerende (lodger). Explain such words on the site the first time.
