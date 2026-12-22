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
- UI-språket är **engelska överallt**. En ny dag börjar kl. 04:00.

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
- Med testdata kan lönearket ("Payday") ligga över hjälten. Tryck "Later" först.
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
  - Instrument Serif (kursiv) för citaten.
  - Textstorlekar skrivs `calc(N*var(--fs))` (Dynamic Type).
- **Färgbetydelser:**
  - privat = grön, företag = marinblå
  - grönt = upp, rött = ner, så där behövs inget +/−
  - minus i ekonomin är vitt
  - ingen moms någonstans
- **Ikoner** används bara på knappar och i menyer.
- **Inställningar** nås via ett kugghjul högst upp till höger på alla sidor.
- **Håll in:** en vit linje ritas runt elementet. Hel linje betyder att åtgärden sker.
- **Ångra:** en tillfällig Ångra-knapp visas vid radering, och man sveper för att ta bort i listor.
- **Klassnamn som redan används:** `.pl`, `.prow`, `.pempty`, `.sk`, `.qa`, `.hbur/.hbr/.hbs/.hbc`, prefixet `wk` (walkthrough) och `.pl-d`. Kolla med grep innan du inför nya klassnamn.
- `vib()` gör ingenting på iPhone i webbappar. I iOS-appen går den till Capacitors Haptics (v3.15.4): <=5 urvalsklick, 6–9 lätt, 10+ mellan, lista = lyckat.

### Tangentbord
- **Tvinga aldrig scroll.** Appen flyttar bara ett fält som faktiskt är dolt, och då minimalt.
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
| Hjälten | Bildrutan med dagens citat överst på Din edge |
| Svarsvyn | Dagens svar i hjälten (tryck på hjälten) |
| Walkthrough / guiden | Guiden som körs i riktiga appen |
| Morph | En form förvandlas till en annan |
| Preloadern / dagräknaren | Startskärmen med fyra färgade Edge / "Day N−1" som rullar till "Day N" |

## De fyra sidorna (kort)
- **Din edge:** hjälten med citat, ringen, To-do, Tomorrow, Your journey och Finances (Private/Business).
  - Kurvan: frågor besvarade **och** 3 klara påminnelser ger +1 %. En av dem ger +0,5 %. En tom passerad dag ger −1 %.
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
  - Widgets (Motivation, Calm, Energy …) med "If → …"-regler.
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
- Ingen grön rad när dagen är klar. **Inget blinkar eller andas** (inte heller dagens rutor).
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
