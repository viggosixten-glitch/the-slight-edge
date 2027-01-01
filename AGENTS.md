# AGENTS.md – Edge (the-slight-edge)

Instruktioner för AI-agenter (Codex, Claude m.fl.) som jobbar i det här repot. Läs hela filen innan du ändrar något. Beslut här gäller före äldre specar.

Edge är en personlig självförbättringsapp: livet ska bli 1 % bättre varje dag (inspiration: *The Slight Edge* av Jeff Olson). Den körs som hemskärmsapp på iPhone och publiceras med GitHub Pages: https://viggosixten-glitch.github.io/the-slight-edge/. Målet är en lansering på App Store som **"1% Edge"** (hemskärmsnamn "Edge") via Capacitor.

## Svarsstil
- Skriv på **svenska**, om inte engelska uttryckligen begärs. Börja varje svar med **"Tjo brorsan"**.
- Rakt på sak, rationellt och objektivt. Inget smörande och inget fluff. Ge inga snälla svar som blir missvisande.
- Gå på djupet när det behövs, men inte för långt. Inga upprepningar och inget vid sidan av uppgiften.
- Visa statistik och jämförelser visuellt (bild, diagram, tabell) när det går.
- Bygg bara det som efterfrågas. Fråga hellre om något är oklart eller inte beslutat än gissa stort.

## Regler som aldrig bryts
1. **Pusha aldrig utan att fråga först.** Fråga "Ska jag pusha vX.Y.Z?" och vänta på ett ja. Ägaren vill hellre se helheten och ta **en push i slutet** än många små pushar i etapper.
2. **Byt aldrig färger utan att fråga.** Färgerna är som i v3.11. Designtokens med en egen accentfärg per sida (v3.12) gillades inte och är borttagna. Står det något annat i äldre specar gäller det inte längre.
3. **Habits behåller sina egna färger.** Varje habit har sin färg.
4. **Ändra aldrig `index.html` direkt.** Den byggs från `src/`.
5. **Repot är publikt och får aldrig innehålla personlig data.** Appen startar helt tom. All riktig data finns bara i telefonen.
6. **Datastrukturen får aldrig brytas utan migrering.** Se Data nedan.
7. Ägaren ändrar inget själv på GitHub. Agenten sköter koden, men pushar bara efter ett ja.

## Hur appen är uppbyggd
- En PWA som publiceras som **en enda HTML-fil** (`index.html`), plus `sw.js` (offlinestart), `manifest.webmanifest` och `icon-180.png`.
- Källkoden ligger i `src/`:
  - `head.html`, `body.html`, `html/*.html` för HTML-delarna
  - `css/app.css` med all CSS
  - `js/01-core.js` … `13-sw.js`, en modul per del:
    - core och lagring
    - render och sheets
    - cashflow och wow
    - events
    - gym
    - shared
    - habits och playbook
    - walkthrough
    - squircle
    - registrering av service workern
  - `order.json`, som anger i vilken ordning delarna sätts ihop
- `tools/build.mjs` bygger `index.html` och `sw.js` från `src/`. esbuild kontrollerar syntaxen.
- **Version:** `APP_V` i `src/js/01-core.js`. Bygget skriver samma version till `sw.js`, och den syns längst ner i inställningsmenyn. Numreringen gick från v1.12 till v3, sedan v3.1 … v3.14, v3.14.1 osv. Höj versionen vid varje release och skriv en rad i `CHANGELOG.md`.
- **Service workern** startar appen från cachen. En ny version laddas ner i bakgrunden och används vid **nästa** start, och då visas "New version ready".
- **Språk (v3.17):** engelska är standard oavsett telefonens språk, svenska väljs i Settings → Language. All synlig text (även aria-label, placeholder och toasts) skrivs på engelska i koden som `$t('Text')`, med `{0}` för värden, och får en rad i `src/js/00-lang-sv.js`. Enhetstestet säger till om en rad saknas. Lika stavade ord skiljs med `$t('Back|muscle')`.
  - **Playbook, Habits, Edge/My Edge och Gym översätts aldrig** (aldrig "Spelbok"). Samma sak för titlarna på egna sidor: muskelgrupperna, Personal bests, Body weight och Cash flow.
  - **Muskelgrupper, poser och övningsnamn i Gym är alltid engelska** (Chest, Front double biceps, Bench press …), även i exemplen.
  - Det användaren själv skrivit översätts aldrig. Playbooks förvalda rutor och regler följer språket tills man ändrat dem (`pbLang`).
  - Byte av språk startar om appen. Valet ligger i `S.lang` och speglas i `localStorage['edge:lang']`. Import av backup byter inte språk.
- En ny dag börjar kl. 04:00.

## Kommandon
```bash
npm ci                 # installera
npm run build          # bygg index.html + sw.js från src/
npm run check          # kontrollera att index.html och sw.js stämmer med src/
npm test               # enhetstester (tests/unit)
npm run smoke          # röktester med Playwright/Chromium (tests/smoke)
npm run release        # allt ovan i följd – kör innan du frågar om push
```
GitHub Actions (`.github/workflows/test.yml`, "Tester") kör check, enhetstester och röktester vid varje push till `main`.

## Arbetsflöde
1. Kör `git pull` först. Den senaste koden finns alltid på GitHub.
2. Ändra i `src/` och kör `npm run build`.
3. Testa i mobilstorlek, 390×844. Walkthrough testas även i 375×667 och 430×932.
   - Testa alltid **med simulerad notch och hemindikator**: ersätt `env(safe-area-inset-top,0px)` med 59px och `env(safe-area-inset-bottom,0px)` med 34px i testkopian.
   - Ta skärmdumpar som visar ändringen.
4. Kör `npm run release`. Allt ska vara grönt.
   - Kör testerna ett i taget, eftersom parallella webbläsare ger falska fel.
   - Testa inte exakt textstorlek på långa titlar. GitHubs typsnitt är bredare.
5. Sammanfatta och fråga "Ska jag pusha vX.Y.Z?".
6. Efter ja: commit `vX.Y.Z: kort beskrivning` och push till `main`.
   - Använd GitHubs noreply-mejl: `325773469+viggosixten-glitch@users.noreply.github.com`.
   - Kolla att "Tester" blir grön. GitHub Pages uppdateras efter någon minut.
   - Taggar pushas bara lokalt.
7. Påminn ägaren om att köra `git pull` i Edge-mappen på Macen och starta om appen på telefonen.

**Testfällor:**
- Testa svep och tryck med riktiga touch-händelser (`Input.dispatchTouchEvent`, 16 ms mellan stegen), inte musklick: v3.28 bockade av raden på telefonen men var grön i testerna.
- Med testdata kan löneraden ("Salary …") ligga överst i Finances. Sätt `salarySnooze` om den stör.
- Plusknappen i en tom hjälte fångar tryck mitt i bilden.
- Habits är sida 1 (`goPage(1)`). Diagrammet kräver habits som startade minst 6 dagar bakåt.
- För att testa dagräknaren: sätt `start` bakåt, `ob:1` och ta bort `plDay` *innan* sidan laddas, till exempel med Playwright `add_init_script`.

## Principer
- **"Stupidly simple".** Appen får inte bli för full, och ingen ska behöva vara inne 15 min om dagen. Hellre förenkla och slå ihop funktioner.
- **Nya funktioner** hamnar i första hand på Din edge.
- **Göra i stället för att anteckna.** Man trycker på kroppen, vågen eller skivstången i stället för att skriva siffror. Använd rullande skalor (linjaler) i stället för inskrivna tal.
- **Interaktionsfrågor:** gör som iOS gör som standard.
- **Mjuka övergångar överallt och inget hack alls:**
  - Animera bara `transform` och `opacity`.
  - Kör aldrig två animationer på samma egenskap samtidigt.
  - Inga filter-animationer.
  - Respektera minskade rörelser.
  - **Listor (v3.15.4):** ändringar på Din edge går via `flipRender(pre)`. Allt i `#app` glider då på plats (`translate`), nya block tonas in. Det som ska bort lyfts ut med `ghost()` i `pre` (mätt före omritningen) och animeras bort med transform/opacity medan resten glider. Rita aldrig om listan med bara `render()` när något läggs till eller tas bort.
  - **Kurvor (v3.15.4):** utanför gymmet bara ut `.23,1,.32,1`, fjäder `.32,.72,0,1`, mjuk in-ut `.65,0,.35,1` och lämnar `.4,0,1,1`. Gymmets morphkurvor rörs inte.
  - **Suddigt till skarpt (v3.15.6):** animera aldrig `filter`. Lägg en kopia med fast `filter:blur()` och tona den med opacity (som gymfigurens fyllning i `gFillIn`).
  - **En sak åt gången:** efter rensning bara Ångra, inget kvitto eller konfetti samtidigt.
- **Missa aldrig två gånger.** En missad dag straffas inte. Två missar i rad markeras.
- **Sidbyte sker bara via pillren**, aldrig med swipe. Byter man sida stängs det som ligger ovanpå (vyer, ark, vågen).

## Design
- Apple-stil, svart bakgrund `#08080B`, mättade färger, **inga kantlinjer**, squircle-hörn.
- **Marginal:** 16 px, och 20 px från 430 px bredd (`--gut`). Fristående text ligger 6 px innanför.
- **Luft:** 12 px inom en sektion och 32 px mellan sektioner. Tryckytor är minst 44 px.
- **Konturer:** alla är 2 px på skärmen.
- **Inga förklarande hjälptexter i appen.** Undantagen är en mening i tomma lägen (`.ehint`) och ett engångstips om håll in och svep. Förklaringar finns bara i walkthrough.
- **Glow:** ingen på ytor. Undantag:
  - ljuset under linjerna i Your journey och i Habits-diagrammet
  - ljuset under vald flik
  - gymmets blå lampa
  
  Aldrig "snorgrönt" (lime eller blekgrönt), alltid mättad grön.
- **Diagram:** samma stil överallt:
  - rubrik i `.jlab`-stil
  - linje på 3,4 px med exponentiellt avtagande ljus under
  - flikar `.jseg` med lysande linje under vald flik
- **Typsnitt:**
  - Egna inbäddade EdgeBlock och EdgeRound. EdgeRound används **bara** för beloppen i ekonomin.
  - Instrument Serif (kursiv) för ditt why i bilden på Edge.
  - Textstorlekar skrivs `calc(N*var(--fs))` (Dynamic Type).
- **Regnbåge betyder alltid brandfärgerna** (v3.26, ägarens beslut): sand `#F4A65A`, lila `#D946EF`, blå `#3E7BFF`, grön `#10D95B`, i den ordningen. Aldrig röd–gul–grön–blå. De står i `QRB` (`02-qring.js`) och i `.qbox::before`.
- **Färgbetydelser:**
  - privat = grön, företag = marinblå
  - grönt = upp, rött = ner, så där behövs inget +/−
  - minus i ekonomin är vitt
  - ingen moms någonstans
- **Ikoner** används bara på knappar och i menyer.
- **Inställningar** nås via ett kugghjul högst upp till höger på alla sidor.
- **Håll in:** en vit linje ritas runt elementet. Hel linje betyder att åtgärden sker. I Habits tar man alltid bort en avbockning genom att hålla in rutan, på alla sorters habits (v3.26, ägarens beslut). Ett tryck får aldrig ta bort.
- **Redigera en habit (v3.26):** `prFade()` tonar bort hela `#pr>.pwrap` (klassen `pediting`), aldrig enskilda element, så att nytt innehåll inte kan bli kvar bakom. Panelen heter `.prform`. Ägaren vill att rörelsen är långsam och tydlig: namnet i raden blir textfältet, färgrutorna byter färg på plats och resten viks ut, sedan samma väg tillbaka. Tempot styrs av `Z`.
- **Bilden på Edge:** ingen fyllning eller toning över bilden (ägarens beslut). Texten har bara skugga.
- **Ångra:** en tillfällig Ångra-knapp visas vid radering, och man sveper för att ta bort i listor.
- **Klassnamn som redan används:** `.pl`, `.prow`, `.pempty`, `.sk`, `.qa`, `.hbur/.hbr/.hbs/.hbc`, prefixet `wk` (walkthrough) och `.pl-d`. Kolla med grep innan du inför nya klassnamn.
- `vib()` gör ingenting på iPhone i webbappar. I iOS-appen går den till Capacitors Haptics (v3.15.4): <=5 urvalsklick, 6–9 lätt, 10+ mellan, lista = lyckat.

### Skriva text: aldrig i en ruta (v3.29, ägarens regel, gäller överallt)
- Det man lägger till eller ändrar animeras upp på sin plats och man skriver direkt i det. Ingen `sheet()` för text eller siffror. Rutor finns kvar för annat: språk, valuta, datum, bilder, återställning, inklistrad backup.
- Inga knappar för spara eller avbryt. Done, tryck utanför eller sidbyte sparar. Escape ångrar. Tom ny rad = försvinner, tömd gammal text = den gamla kommer tillbaka. Done skapar ingen ny rad.
- Motorn är `src/js/02-write.js`: `wrOpen({row,fields,save,done})`, `wrText` för en ensam text, `wrGrow` för att låta raden växa ur sin knapp (och tillbaka). `WR` är den enda öppna redigeringen. Ekonomin ligger i `04-write-money.js`, gymmet i `07-write-gym.js`.
- Fältet ska ha exakt textens mått så att inget rör sig när det blir skrivbart (mät, högst 1 px). Fokus måste sättas i samma tryck, annars kommer inte tangentbordet upp på iPhone.
- En funktion som ritar om en sida börjar med `wrFlush()`, annars försvinner det man skriver. Knappar inne i en rad som redigeras ska ha `data-wr data-keep`.
- Tester: `tests/smoke/skriv.test.mjs`.

### Tangentbord
- **Raden man skriver i glider alltid mjukt till precis ovanför tangentbordet (12 px)** och sidan går tillbaka när man är klar (ägaren 29 dec, v3.30). Allt sköts av `08-kbd.js`, lägg aldrig till egen `scrollIntoView`. Drar man själv i sidan släpper appen. iOS säger till först när tangentbordet är uppe, därför har appen höjden för varje iPhone-storlek från början (`kbStd`), sparar sedan den riktiga (`edge:kb`, siffror `edge:kbn`) och börjar i samma tryck, innan man skrivit något (v3.35). `interactive-widget` ska vara `resizes-visual`. Rutor längst ner använder `--kb`, som glider med samma fjäder (`kbVar`).
- Nya fält fokuseras med `focus({preventScroll:true})`. Frågorna, arken och guiden har egen placering och rörs inte.
- **På iPhone står raden ALLTID på samma inbyggda höjd, innan man skrivit något** (ägaren 31 dec, v3.37: innanför y 133–492 på en skärm som är 852 hög). `kbStd` gäller, telefonens värde (via `kbFix`) får bara lyfta mer, aldrig sänka. Rörelsen är en enda mjuk glidning som aldrig vänder (ägaren 31 dec). **Använd aldrig `visualViewport.offsetTop` på iPhone** (v3.38): på ägarens telefon är den 117 fast radernas läge redan tar hänsyn till den, och raden hamnade då bakom tangentbordet. Räkna läget med `kbDoc`. Uppmätt på ägarens iPhone (393×852, sidan 793 hög från y=59): tangenterna 301, Safaris list 58, tillsammans 359.
- Om tangentbordet är uppe avgörs bara av `innerHeight − visualViewport.height`.
- Inget fast överlägg (dimning, ring, panel) får synas medan man skriver.

### Inget får röra sig i sidled
Alla sidor ska bara gå att scrolla upp och ner, inte en enda pixel åt sidan.
- Scrollytor (`.gv`, `.bs`, `.qas`, `.qstage`, `.cfv`, guiden) har `overflow-x:hidden` och `touch-action:pan-y`.
- Inget element får sticka ut utanför skärmen.
- Reglage som dras i sidled (linjaler, händerna på pull-ups) har egen `touch-action` och styrs av JS.
- Gymmets huvudsida är helt fast, och figuren skalas till skärmen.

## Bakgrund (v3.15)
Playbook, My Edge och Gym har mjuka färgmoln i sidans färg (sand, grön, blå). Det är ren CSS i `.mesh` och inga bilder. **Habits har ingen bakgrund** (ägaren ångrade sig). Toppen är svart (eget toningslager, ingen mask). Byte mellan sidor sker bara med opacity.
- **Allt ska smälta in i bakgrunden:** ytor som ligger direkt på sidan (`.card`, `.cost`, `.mcard`, `.inl`, `.psug`, `.pcard`, `.pempty`, `.pres`, `.glow`) har ingen egen fyllning, så inga kanter syns. Lägg aldrig en solid bakgrundsfärg på en ny yta på de sidorna.
- Gymmets vyer (`#gv`) täcker bakgrunden: `html.gvo` stänger av lagret och pillerradens oskärpa medan en vy är öppen, för mjukare övergångar.

## iOS-toppen (suddig mörk topp i hemskärmsappen)
- **Orsak:** iOS 26 lägger en scroll edge-effekt (suddig toning) överst i installerade webbappar, om det inte finns ett godkänt fast element överst.
- **Fix (v3.14):**
  - Ingen `apple-mobile-web-app-status-bar-style` med `black-translucent`.
  - En osynlig fast remsa `#sbstrip` direkt efter `<body>`: 11 px hög, full bredd, `z-index` max och `pointer-events:none`. Bakgrundsfärgen är deklarerad men osynlig med `background-clip:text`.
  - `sbTint()` i `07-gym.js` byter remsans färg, till exempel guld i Personal bests.
- **Lägg aldrig tillbaka `black-translucent`**, och lägg aldrig `backdrop-filter` på det som ligger överst.
- **Om status-meta ändras** måste ikonen tas bort från hemskärmen och läggas till igen. Exportera en backup först, för borttagningen kan radera datan.

## Data, backup och säkerhet
- All riktig data ligger i appen på telefonen, inte på GitHub. **Ta aldrig bort hemskärmsikonen utan att först exportera en backup.**
- Allt sparas automatiskt via `store` i `01-core.js`. Dokumenten är `main` (= `S`), `gym` (`{G,L}`), `pr` (`{PR,PRD}`), `pb` (`PB`) och `widget`. Varje dokument sparas i IndexedDB (databasen `edge`) och speglas i localStorage (`edge:namn`). Vid start vinner den nyaste kopian.
- **Bilder** sparas i IndexedDB (`img`), max 12 st, och följer med i backupfilen.
- **Schemaversion:** `S.v` och `DATA_V`. Ändras datastrukturen ska du höja `DATA_V` och lägga en funktion i `MIG`. Migreringen körs vid start och vid import. `checkData()` lagar trasiga datum.
- **Ögonblicksbilder:** en per dag (7 sparas), och de kan återställas via Settings → Restore.
- **Backup:** Export backup och Import backup. `backupCheck` visar vad filen innehåller innan något ersätts.
- **Förberett för native:** `NATIVE`, `isPro()`, `widgetData()` och `widgetPush()`.

## Ordlista
| Ord | Betyder |
|---|---|
| Piller | De fyra färgade knapparna högst upp som byter sida |
| Din edge | Startsidan (grönt piller) |
| Dagens edge / ringen | Frågor + påminnelser som morphar till "1 %" |
| To-do / Tomorrow | Påminnelserna ("x of 3 done") och listan för imorgon |
| Your journey / kurvan | Diagrammet på startsidan |
| Hjälten | Bildrutan med ditt why överst på Din edge |
| Svarsvyn | Dagens svar i hjälten (tryck på hjälten) |
| Walkthrough / guiden | Guiden som körs i riktiga appen |
| Morph | En form förvandlas till en annan |
| Preloadern / dagräknaren | Startskärmen med fyra färgade Edge / "Day N−1" som rullar till "Day N" |

## De fyra sidorna (kort)
- **Din edge:** hjälten med ditt why, ringen, To-do, Tomorrow, Your journey och Finances (Private/Business).
  - **Ringen och kurvan (v3.18, v3.19):** tre lika stora delar: frågor, to-dos (andelen av dagsmålet, 2 av 3 = två tredjedelar) och habits (hel när tre habits är klara, `HBGOAL`, hur många man än har. Alla habits räknas lika). Allt klart ger +1 %, inget alls ger −1 % när dagen är slut. Utan klara habits kan ringen aldrig bli full (ägarens beslut 27 dec). Alltid tre block, aldrig två. Tryck på en ring som inte är full visar delarnas namn längs ringens utsida i ett par sekunder (`ringLab`).
  - **Ringen och To-do är två delar (v3.25, ägarens beslut):** statusraden (`.rst`) hör till ringen, pluset (mild grå, `var(--s2)`) ligger sedan v3.28 mellan de to-dos som är kvar och de avklarade (`#remh`), och en ny to-do hamnar precis ovanför det.
  - **Ringens form (v3.22, ägarens bild):** tjocka block med raka ändar och smala, jämnbreda gluggar kl. 12, 4 och 8 (`RR`, `RW`, `RG`). Blocken fylls medsols. När allt är klart växer alla tre blocken medsols in i gluggen framför sig, samtidigt och i samma gröna (`.rgap`), och först därefter spelas 1 %. Aldrig vitt i animationen och aldrig två bitar (ägarens beslut 27 dec).
  - **Sviten (v3.19):** en dag räknas om minst en del av ringen är hel (`dayWon`). En enda habit räcker inte.
    - Ett gympass, eller en annan habit med veckomål, räknas som en gjord habit. En vilodag kostar aldrig något.
    - Gäller från `S.r3`. Passerade dagar låses i `S.hp`, så att gamla dagar aldrig räknas om när en habit tas bort. Använd `isFull(f)` för hela 1 %, aldrig en egen gräns.
  - **Svepet (v3.31):** `swDraw` i `06-events.js` ritar raden, Steps och Delete tillsammans, utan CSS-övergångar. Raden är genomskinlig, så inget får ligga under den, bara Delete går 1,5 px in under det heltäckande Steps: varje yta slutar exakt där nästa börjar (`sqGap`). Lägg aldrig transition på `transform` eller `clip-path` där. Färgerna (v3.33) är rena `#FFA921` och `--red` med mörka ikoner, utan toningar, genomskinlighet, ljuskant eller egna hörn. Bara rutan (`.swipe`) klipper ytterhörnen, med samma kontur som to-don. Steps är 25 % av raden och Delete 20 % (`DELW`), ikonerna ligger i ytornas optiska mitt (`--ox`). Knapparna ska vara helt bortklippta när raden är i vila, och to-do-raderna får inte ha `backdrop-filter`: båda delarna gav ett blink när svepet började (v3.34).
  - **Checkar i to-dos (v3.28, ägaren valde "Ringen blir checkar", `02-steps.js`):** ringen delas i lika många bitar som checkar, och bitarna glider ner och blir checkarnas cirklar. En rad öppen åt gången.
    - Data: `x.st=[{t,d}]` på raden i `S.rem`, `x.sb` = checkarna som de var innan raden blev klar. Varje kod som ändrar `S.doneLog` för en to-do ska anropa `tkDone`/`tkUndone`, och arkivering ska ta med `...tkKeep(x)`.
    - Allt utseende räknas ur fjädrarna i `TK[id]` (`tkPaint`). Lägg aldrig till en CSS-övergång på `.tkr` och dess delar, då slutar rörelsen vara densamma åt båda hållen.
    - Ägaren vill se tydligt hur varje bit blir sin egen cirkel (två steg, 1 s) och ha små mellanrum i ringen (högst 7,5°). Bitarna får aldrig korsa varandra: ringens övre bitar hör till listans övre checkar (`tkSlots`).
    - Ingen notis om dagens procent efter morgonfrågorna (ägarens beslut): "det behövs inte".
    - Svep åt vänster visar Steps och Delete (`swDraw`, `sqGap` i `06-events.js`): ytorna är exakta mellanrum mellan två likadana kanter, så inget syns bakom det genomskinliga kortet. Avklarade rader och Tomorrow har bara Delete.
    - En to-do räknas som en i ringen, hur många checkar den än har. Den sista checken gör hela to-don klar.
    - `.tkr` får aldrig ha `clip-path` eller `backdrop-filter`: då slutar glaset (`.tkg`) göra det bakom suddigt.
  - **Morgonfrågorna (v3.26: viktigaste saken, när, två till, varför):** en fråga per skärm. Först dagens sak i ett tomt fält. Visa aldrig förslag där: ägaren tycker att de blir irrelevanta. To-do-listan ligger bakom "Choose from To-do". Sedan When? som en sol man drar (`02-sun.js`, v3.22, ägarens idé): himlen är sju lager som tonas med opacity (`SUNK`), solen flyttas med transform, `sunOff()` måste köras på varje väg ut. Sedan två saker till (`QTWO`, v3.26) i tomma fält som aldrig krävs: tomt ger knappen Skip. Sist why, varje dag (v3.24, ägarens val), med ägarens förklaring: vet man varför blir det lättare att göra. Under fältet ligger de tre senaste olika svaren (`whyLast`) som droppar av flytande glas (`02-liquid.js`, v3.27, ägarens önskan). De får inte likna skrivfältet (ägarens beslut): så breda som texten (`liqFit`) och i Instrument Serif. Droppen räknas ut på en canvas eftersom iPhone inte kan bryta ljus med `backdrop-filter`. Done tar förklaringens plats när man skriver, så att inget flyttar sig. Ingen annan förklarande text på skärmen. Senaste svaret ligger i `S.why` och visas centrerat i `.hwhy` nere i bilden på Edge, med själva frågan under (ägarens beslut). **Inga citat någonstans i appen** (borttagna v3.27, ägarens beslut). Öppnas med en regnbågsring som växer till ramen i en enda rörelse utan stopp, och går samma väg tillbaka till en liten ring där checken ritas i grönt på frostat glas (`02-qring.js`, v3.26, ägarens idé). Ringen och det frostade glaset (`.qbg`, eget lager bakom `.qbox`) är en enda sak utan glipa, bilden ligger alltid bakom och rörs aldrig, inte heller kortet när egen bild saknas (testa alltid båda): `heroKeep()` ritar om allt runt den, och den har alltid den höga rutans mått. Skala aldrig ringen, rita om den, annars blir den suddig. `.hero.tall` ger bilden rätt höjd redan innan. Solens klass är `.qsun`, `.sun` är söndagarna i Habits och Gym. Går att stänga (`S.qOff`), då öppnas de inte av sig själva igen samma dag.
- **Gym (blått):**
  - Linjefigur som ritas fram och morphar till en pose per muskelgrupp.
  - Veckans pass visas som prickar. Söndagens S är röd.
  - Muskelgrupper tränade de senaste 7 dagarna är ifyllda.
  - Färger: bröst röd, lats violett, core orange, ben cyan, armar blå.
  - Vågen för kroppsvikt har punktmatris-siffror och knappen Done.
- **Habits (violett):**
  - Rutnät med 9 kolumner och 15 färger med gradient.
  - Typerna Every day, Hours, Times och Experiment.
  - Gym-habiten fylls av gympassen.
  - Diagrammet är dolt de första 6 dagarna.
- **Playbook (sand/amber):**
  - **Rutorna är klart, fasat glas utan ledstrip (v3.23, ägarens referensbild):** klassen `.pbgl`, bara gradienter, box-shadow och en stillastående blur på fasen, aldrig `backdrop-filter`. Glansen ska vara svag och allt vitt lite genomskinligt (`--pbwh`). Liten ikon ovanför namnet, ingen ikon i öppen ruta. Lägg aldrig tillbaka reflexer eller blänk över ytan: ägaren tycker att det ser plastigt och AI-gjort ut. Alla rutor ser likadana ut, färgväljaren är borttagen (`w.c` finns kvar i datan).
  - **Sidans ordning (v3.19):** "Right now" (`pbNow`: pågående timer, annars Edge-förslaget, annars efter klockan), "What do you need?" (rutorna) och "What works for you" (`pbBest`, bara regler som hjälpt).
  - **Öppen ruta (v3.19):** lägena överst (`pbChips`, byter aldrig plats), en sak att göra, en knapp, och en lugn rad med Make it a habit, Edit och +. Lägg inte tillbaka listor med regler i rutan.
  - Efter knappen frågar rutan "Did it help?" (`r.u` hjälpte, `r.n` hjälpte inte). Regeln som hjälpt oftast är vald när rutan öppnas. En färdig regel (`PB_DEF[].x`) sparas i rutan när man använt den och tas bort efter två fler "Not really" än "Yes". Egna regler tas aldrig bort.
  - **Verktyg (`PBT`):** andning i Calm, fokustimer i Focus (`PB.run`, sluttid, överlever omstart) och Wind down som skriver till Tomorrow. "Make it a habit" gör en daglig habit av regeln.
  - **Playbook kommer till användaren:** ett förslag på Din edge (`nuKey`), bara i tre lägen (kväll utan plan, dagen efter en miss, inget avbockat efter kl. 12), högst en gång per dag och läge.
  - Inga `backdrop-filter`, blend-modes eller filter-animationer.
  - Bryt inte morph-detaljerna: stäng ignoreras 0,45 s, `min-height` på `#pb`, `.pblay` med `overflow:clip`.

## Gym – beslut som är tagna
Målet är **"stupidly simple"**.
- **Ny övning:** bara ett namn, klart på max 10 s. Vikten visas tom (`–`) och det blir 3 set som standard. Antal set och vikt ändras via ⋯. Inga threshold- eller weight step-fält.
- **Tre prickar** är vågräta (⋯). Ingen vilotimer.
- **Muskelgrupperna (stil C):**
  - Svart botten med en blå lampa uppifrån.
  - Gym-pillret morphar till lampans blå linje: först centrerat till rätt bredd, sedan tunnare och upp samtidigt. Baklänges när man går tillbaka.
  - **Posen är inzoomad på vald muskelgrupp (v3.16, Bullen bad om det):** rutan per muskel står i `POSE_ZOOM` och toningen i `PZ_FADE`. Hela figuren ska inte visas där. Statistiken ligger på en rad under posen, aldrig ovanpå figuren.
  - Lampans linje blinkar aldrig. Bara ljuset tänds, och det rör sig inte nedåt.
  - Ljuskäglan har raka kanter och klipps vid skärmkanten.
  - Linjen ligger lika långt under titeln på alla sidor.
- **Övningskorten:**
  - Osynliga på svart och lyses upp av lampan. Alla kort lyser lika mycket och bara när lampan är tänd.
  - Ingen småtext i korten (inga "4 sets", "Last" eller summeringar).
- **Set:** siffran över den blå linjen med ljus uppåt, inga rutor.
  - Ett tryck på ett tomt set loggar och öppnar linjalen direkt.
  - Inget får hoppa eller flytta sig när man trycker.
- **Progress:**
  - Muskelgrupperna har **ingen** progress-sektion.
  - Marklyft och Pull-ups har ett ark med kurvan som öppnas med ett svep uppåt.
  - Progress ska aldrig synas direkt.
- **Sidtitlar** är 40 px, samma som Gym-titeln. De krymper bara om de inte får plats.
- **Add exercise** har ingen ruta.
- **Marklyft:** skivor läggs på och tas av med tryck. Utan övningar finns bara ett plus.
- **Personal bests:**
  - Grekiska vita pelare på guld, max 7.
  - Inzoomat efter hur många pelare som finns.
  - Ett tunt vitt plus med en enkel krona uppe till höger.
  - Pelarna står mitt på skärmen och glider upp underifrån när man går in, 1:an först.
- **Arbetssätt vid buggar (Bullen gillar det, 18 dec):** filma eller ta bildrutor av felet, beskriv det konkret med bild och bekräfta med Bullen innan du fixar. Ställ frågor när något är oklart.
- **Morpharna (`lbShapes`, `puShapes`):** startläget ska se ut exakt som ikonen på Gym-startsidan, och inga former får ligga omlott (allt är genomskinligt). Kronans hover är guld, allt annat har den blå gradienten.
- **Premium-look (v3.15.2):** grå ytor är genomskinliga (`--s2` är rgba). Allt svart i gym (figur, ikoner, posefigurer) är `--figf` (genomskinlig grå, sedan v3.15.5 bara 3 % vit, mycket mer genomskinlig än `--s2`), så former i gym får inte överlappa varandra (då syns linjer igenom): rita delarna kant i kant i stället. Figurens vita linjer tunnas med masken `zthin`. Kopior av figuren måste gå genom `figUniq`. Skivstången: skivor utan mellanrum, bred krage som sitter ihop med stången. Gröna ringen har ett grönt sken. Habits-raderna har 5 px mellanrum både vertikalt och horisontellt. `--s2` är `rgba(255,255,255,.085)`: använd alltid `var(--s2)` för grått, aldrig en hårdkodad grå färg. Hover/val i gym är halvgenomskinligt blått. Private/Business-väljaren animeras med `segSlide` (pillret ligger i väljaren, `swapCard` flyttar med den gamla väljaren). Hover/val i gym: Gym-pillrets gradient (`#ghg`, #2563EB till #22D3EE, 82 %) på allt, fyller från formens mitt på 0,7 s via `clip-path:circle()` på `.zf` (ikonerna får `.zfc`-kopior bakom linjerna från `figHov`). Klippet tar även bort träffytan, så `.zf` har `pointer-events:none` och trycket tas av en osynlig oklippt kopia `.zh` (skapas i `figHov`). Klipp aldrig något som ska gå att trycka på. Vita linjer ändras aldrig vid hover. Grå ytor är frostat glas (Bullen bad om det 18 dec, med referensbild). Habits-vågen bara vid avcheckning.
- **Stängerna på Gym-startsidan** (ikonerna Pull-ups och Marklyft) har ingen synlig ände: de fortsätter ut ur bild till höger (`#gym svg.fig{overflow:visible;clip-path:inset(0 -100vw 0 0)}`, klipps av `#pages`). Gör aldrig stängerna kortare och lägg ingen sidoscroll på sidan.
- **Stången i Pull-ups och Marklyft** ska alltid vara konstant och full (aldrig tonas eller korsas) hela vägen in och ut ur bild. Byte mellan riktiga stången och morfen (`mlFrame`) är ett hårt byte, ingen tonad korsning.
- **Pull-ups** (heter så, inte "One arm pull-up"):
  - En tecknad hand på var sida om stången.
  - Dra en hand för att ändra greppbredden. Händerna speglar varandra.
  - Tryck byter mellan överhand och underhand för båda händerna.
  - Håll in vilar handen (enarmad).
  - Greppet sparas i `e.grip` och i dagens logg (`c.grip`).
  - Händerna är knubbiga tecknade nävar i en hudton (`#E9A77E`) utan glans, med kontur och linjer en aning mörkare (`#D9946B`). Ovansidan är platt och underarmarna korta.
  - Underhand: handflatan bakom stången, fingrarna framför och en liten tumme tätt under stången.
  - En inaktiv hand ritas i ett lager och tonas ned som en grupp, så att den knappt syns. Ingen streckad kontur.

## Habits – beslut
- Ofyllda dagar visas bara som kontur i habitens färg.
- Rutorna tonas successivt ju äldre de är (`PFO`), svagast under namnet så att texten inte störs.
- **Grönt ljus när dagens eller veckans mål är klart (v3.18, Bullen bad om det tillbaka):** ljuset glider ut från dagens ruta (`.prr::before`) och habiten behåller sin egen färg. **Inget blinkar eller andas** (inte heller dagens rutor).
- Ett tryck på en ruta ger en våg (bara transform) i samma kolumn i de andra raderna, uppåt och nedåt. Ingen ruta lyser upp.
- Diagrammet: ingen separat väljare (inga prickar eller piller, ägaren ville inte ha dem). Håll i diagrammet, dra till linjen du vill ha och släpp där: den får fokus. Ett tryck nära en linje väljer den också.
- Inget "Never miss twice"-orange.

## Walkthrough (guiden)
- Körs i riktiga appen med användarens egen data. Startar automatiskt för nya användare (`S.ob===0`) och från Settings → Walkthrough.
- **Panelens höjd** `--wph` räknas utan säkra zoner. Ryms inte texten scrollar den i panelen, den klipps aldrig.
- **Läs-steg** har Fortsätt. **Göra-steg** går vidare när man gör saken, eller med "Skip" för just det steget.
- **Avsluta:** ett rött kryss till **vänster** i panelen avslutar hela guiden efter en bekräftelse ("End the guide?").
- **Nya vyer** som kan ligga ovanpå ska läggas i `OB_EXIT`, så att guiden pekar på vyns tillbaka-knapp först.
- **Testa hela flödet** med riktiga tryck, från Välkommen till Du är igång:
  - med tom data
  - med dagens frågor besvarade och vikt inlagd
  - på 375×667

  Inget steg får fastna.

## Nästa fokus
- **App Store-lansering** med Capacitor, native-lager och TestFlight. Planerat native: haptik, Apple Health (Gym-habiten bockas av automatiskt), widget på hemskärmen och notiser. Apples riktlinje 4.2 kräver att appen skiljer sig från webben.
- **Ny appikon**, delningskort i 9:16 och paywall-design.
- **Sömlösa morphar (v3.15.3):** sista bilden får aldrig rätta till något. Fjädrar släpps först nära 0 (≤0,02 px). En kopia som ersätts av originalet ska se exakt likadan ut (samma fyllning, samma `--fw`, ingen WAAPI-opacitet på SVG-grupper: den ritas suddigt, driv toningen i JS). Byte mellan morph och riktig vy: den övre tonar över den stillastående undre, aldrig hårt byte och aldrig båda halvgenomskinliga. Testa med slowmotion-filmning (skala tiden 6x) och jämför bildrutorna runt slutet.
