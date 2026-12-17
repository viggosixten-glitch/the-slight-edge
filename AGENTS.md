# AGENTS.md – Edge (the-slight-edge)

Instruktioner för AI-agenter (Codex, Claude m.fl.) som jobbar i det här repot. Läs hela filen innan du ändrar något.

## Svarsstil
- Skriv på **svenska**.
- Börja varje svar med **"Tjo brorsan"**.
- Var rak och kortfattad. Inget fluff, inga långa förklaringar som ingen bett om.
- Visa statistik och jämförelser visuellt (bild, diagram, tabell) när det går.
- Bygg bara det som efterfrågas. Fråga om något är oklart i stället för att gissa stort.

## Regler som aldrig bryts
1. **Pusha aldrig utan att fråga först.** Fråga "Ska jag pusha vX.Y.Z?" och vänta på ett ja. Användaren vill hellre se helheten och ta **en push i slutet** än många små pushar i etapper.
2. **Byt aldrig färger utan att fråga.** Färgerna är som i v3.11. Användaren gillade inte designtokens eller en egen accentfärg per sida, så det backades.
3. **Habits behåller sina egna färger** (varje habit har sin färg).
4. **Ändra aldrig `index.html` direkt.** Den byggs från `src/`.
5. Användaren ändrar inget själv på GitHub. Agenten sköter koden, men pushar bara efter ett ja.

## Hur appen är uppbyggd
- Edge är en PWA i **en enda HTML-fil** (`index.html`) som publiceras med GitHub Pages från `main`.
- Källkoden ligger i `src/`:
  - `src/head.html`, `src/body.html`, `src/html/*.html` – HTML-delarna
  - `src/css/app.css` – all CSS
  - `src/js/01-core.js` … `13-sw.js` – JS-moduler (core, render, sheets, cashflow, wow, events, gym, shared, habits, playbook, walkthrough, squircle, service worker-registrering)
  - `src/order.json` – i vilken ordning delarna sätts ihop
- `tools/build.mjs` bygger `index.html` och `sw.js` från `src/`.
- Versionen står i `APP_V` i `src/js/01-core.js`. Bygget skriver samma version till `sw.js`. Höj versionen vid varje release och skriv en rad i `CHANGELOG.md`.
- `sw.js` gör att appen startar från cachen och funkar offline. En ny version laddas ner i bakgrunden och används vid **nästa** start.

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
1. Ändra i `src/`, kör `npm run build`.
2. Testa i mobilstorlek (t.ex. 390×844) med simulerad notch och ta skärmdumpar som visar ändringen.
3. Kör `npm run release`. Alla tester ska vara gröna. Testa inte exakt textstorlek på långa titlar, för GitHubs typsnitt är bredare.
4. Visa resultatet och fråga "Ska jag pusha vX.Y.Z?".
5. Efter ja: commit `vX.Y.Z: kort beskrivning` och push till `main`. Kolla att "Tester" blir grön.
6. Påminn användaren om att köra `git pull` i Edge-mappen på Macen.

## iOS-toppen (suddig mörk topp i hemskärmsappen)
- Orsak: iOS 26 lägger en scroll edge-effekt (suddig toning) överst i installerade webbappar, om det inte finns ett godkänt fast element överst.
- Fix (v3.14):
  - Ingen `apple-mobile-web-app-status-bar-style` med `black-translucent` i `<head>`.
  - En osynlig fast remsa `#sbstrip` direkt efter `<body>`: 11 px hög, full bredd, `z-index` max, `pointer-events:none`, bakgrundsfärg deklarerad men osynlig med `background-clip:text`.
  - `sbTint()` i `07-gym.js` byter remsans färg (guld i Personal bests).
- **Lägg aldrig tillbaka `black-translucent`**, och lägg aldrig `backdrop-filter` på det som ligger överst.
- Ändras status-meta måste användaren ta bort hemskärmsikonen och lägga till den igen. Be användaren att exportera en backup först, eftersom borttagningen kan radera datan.

## Inget får röra sig i sidled
Alla sidor ska bara gå att scrolla upp och ner, inte en enda pixel åt sidan. Scrollytor (`.gv`, `.bs`, `.qas`, `.qstage`, `.cfv`, guiden) har `overflow-x:hidden` och `touch-action:pan-y`. Inget element får sticka ut utanför skärmen. Reglage som dras i sidled (linjaler, händerna på pull-ups) har egen `touch-action` och styrs av JS.

## Gym – beslut som är tagna
Målet är **"stupidly simple"**.
- **Ny övning:** bara ett namn. Vikten visas tom (`–`), 3 set som standard. Antal set och vikt ändras via ⋯.
- **Tre prickar** är vågräta (⋯). Ingen vilotimer.
- **Muskelgrupperna (stil C):**
  - Svart botten med en blå lampa uppifrån.
  - Gym-pillret morphar till lampans blå linje: först centrerat till rätt bredd, sedan tunnare och upp samtidigt. Baklänges när man går tillbaka.
  - Lampans linje blinkar aldrig, bara ljuset tänds. Ljuset rör sig inte nedåt.
  - Ljuskäglan har raka kanter och klipps vid skärmkanten.
  - Linjen ligger lika långt under titeln på alla sidor.
- **Övningskorten:**
  - Osynliga på svart och lyses upp av lampan. Alla kort lyser lika mycket och bara när lampan är tänd.
  - Ingen småtext i korten (inga "4 sets", "Last", summeringar).
- **Set:** siffran över den blå linjen med ljus uppåt, inga rutor. Ett tryck på ett tomt set loggar och öppnar linjalen direkt. Inget får hoppa eller flytta sig när man trycker.
- **Progress:**
  - Muskelgrupperna har **ingen** progress-sektion.
  - Marklyft och Pull-ups har ett ark med kurvan som öppnas med ett svep uppåt.
  - Progress ska aldrig synas direkt.
- **Sidtitlar** är 40 px, samma som Gym-titeln. De krymper bara om de inte får plats.
- **Add exercise** har ingen ruta.
- **Personal bests:**
  - Grekiska vita pelare på guld, max 7.
  - Inzoomat efter hur många pelare som finns.
  - Ett tunt vitt plus med en enkel krona uppe till höger.
- **Pull-ups** (heter så, inte "One arm pull-up"):
  - En tecknad hand på var sida om stången.
  - Dra en hand för att ändra greppbredden. Händerna speglar varandra.
  - Tryck byter mellan överhand och underhand för båda händerna.
  - Håll in vilar handen (enarmad).
  - Greppet sparas i `e.grip` och i dagens logg (`c.grip`).
  - Händerna är knubbiga tecknade nävar i en hudton (`#E9A77E`) utan glans, med kontur och linjer en aning mörkare (`#D9946B`). Ovansidan är platt och underarmarna korta.
  - Underhand: handflatan bakom stången, fingrarna framför och en liten tumme tätt under stången.
  - Inaktiv hand ritas i ett lager och tonas ned som en grupp (knappt synlig). Ingen streckad kontur.
- **Guiden (onboarding):** ett rött kryss till vänster avslutar hela guiden efter en bekräftelse.

## Habits
- Ofyllda dagar visas bara som kontur i habitens färg.
- Färgerna syns även på de tonade dagarna.
- Inget "Never miss twice"-orange.
