# Norway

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

- **The farm name is an address:** it changes when people move, so the same person may be Olsen, Haugen and Lid. Fixed surnames became law in 1923.
- Tell namesakes in a parish apart by farm, birth date and spouse. Naming after grandparents is a hint, not a proof.

## Digitalarkivet

Cite the permanent id of the person or page. The National Archives is now called **Nasjonalarkivet** (before: Arkivverket, Riksarkivet).

- **Censuses:** 1910 has birth dates, 1801 only ages. Some are scans only, so browse the pages.
- **Older lists:** manntall 1663–1666 (men and boys, rural) and 1701 (lost for much of the south and east), koppskatt 1645, matrikkel 1647, 1723, 1838, 1886.
- **Church books:** there are two, ministerialbok and klokkerbok. When one is missing or illegible, try the other. Confirmation gives parents and birth date from about 1814.
- **Search:** first name + birth year ± 2 + municipality, without the surname. Use `*`. Then sort by place.

## Closed periods

They move every year, so check. Baptisms are closed about 100 years, marriages 60, censuses 100, adoption 100, deaths about 80 when the cause is written, health and court records 80. Relatives can apply for records about their own dead: put the letter in `leads/waiting.md`.

## After 1920

- **Døde 1951–2014** (Digitalarkivet): almost everybody who died in those years, with birth date and residence. The best tool for grandparents and great-grandparents. Search on the birth date.
- **Graves:** Slekt og Data's Gravminner, begravdeinorge.no. Neighbouring graves often hold family.
- **Newspapers:** 50, 60, 70, 75 and 80 year birthdays come with a small biography. Death notices list the family in order.
- **Books at nb.no:** address books (follow a household year by year), telephone books, tax lists, "Studentene fra 19xx", trade directories, club, bank and company histories, school yearbooks.

## The National Library (nb.no)

After 1880 it often gives more than all other sources together.

**Search without opening anything.** Works from anywhere and shows where the words are:

- `https://api.nb.no/catalog/v1/items?q=<words>&searchType=FULL_TEXT_SEARCH&size=50`, with `filter=mediatype:aviser` (or `bøker`, `tidsskrift`), `filter=date:[19480101 TO 19481231]`, `sort=date,asc`.
- Inside one item: `https://api.nb.no/catalog/v1/items/<id>/contentfragments?q=<words>`.
- Try `"Knut Lidtun"`, `"K. Lidtun"`, `"Lidtun, Knut"`, `"fru Lidtun"`, `"Lidtuns Snekkerverksted"`.
- `?page=` in a link counts scanned pages from 0, so it is usually one or two more than the printed number. Check once per book and write it as `offset` in family.json. Cite the printed page.

**Reading.** Some items are open to all, many books open only from a Norwegian address, and newer newspapers need *utvidet tilgang* (extended access):

- The user applies at https://www.nb.no/applications/access with ID-porten (BankID or MinID). Purpose: research and documentation. Genealogy counts. Only the user can do it.
- Applications are handled in opening hours, often from about 10 on working days. A grant lasts **about 8 hours**. So have `leads/reading-list.md` ready first: 40 to 80 items is a good day. Ask the user to apply in the morning, keep the computer awake and leave that Chrome window alone.
- Read in one tab, one thread, a page every 10–20 seconds. "Close the browser and retry again" means too fast: stop some minutes and go on with one tab.
- In books, read the index (register) first, then the pages it names and those around them. Log each item as read, also when it held nothing.

## Farms and places

- **Bygdebøker**, farm and family histories for nearly every rural municipality, mostly at nb.no. The most productive source before 1800.
- lokalhistoriewiki.no, historielag pages and yearbooks. O. Rygh, *Norske Gaardnavne*, for old spellings.
- norgeskart.no for positions, historical maps from Kartverket for vanished farms, norgeibilder.no for old aerial photos.

## Sea and war

- krigsseilerregisteret.no: Norwegian sailors 1939–1945, ship by ship. warsailors.com: ships and convoys, in English.
- The shipping columns in the local newspaper tell which port a ship was in, week by week. With a seaman's book (sjøfartsbok) or crew list they give a voyage.
- *Våre falne* (nb.no) and fanger.no for the dead and the prisoners 1940–1945. Service records (rulleblad) and the post-war trials (landssvik): Nasjonalarkivet, by application. Ask the user before touching the trials.

## Work and firms

- *Norsk Kunngjørelsestidende* (nb.no): firms founded, changed and bankrupt, with owner and address. *Norges Handels-Kalender* and local "Næringsliv i ..." books. Patentstyret and Espacenet for inventions.

## Emigrants

- Emigration protocols (Digitalarkivet), then the Norwegian American Genealogical Center. Norwegian-American newspapers at Chronicling America and nb.no.
- Search by birth date and parish, since names changed. The 1910 census in Norway asks about stays in America, so look for those who came home.

## Pictures

digitaltmuseum.no, county photo archives, Marcus (University of Bergen), Widerøe's aerial photos of farms (often in local libraries), bygdebøker, school and club books.

**Map service:** Kartverket's open topographic tiles, credit "© Kartverket".
