# Ändringar

Versionen står i appen (Settings, längst ner) och i `APP_V` i `src/js/01-core.js`. `npm run build` sätter samma version i `sw.js`.

## Releaseflöde
1. Ändra i `src/` (aldrig direkt i `index.html`, den byggs).
2. Höj `APP_V` och skriv vad som ändrats här.
3. `npm run release` bygger och kör kontroll, enhetstester och röktester. Allt ska vara grönt.
4. Commit `vX: …` och push. GitHub Actions kör samma tester igen.

## v3.12
- Lagring: allt sparas i IndexedDB och speglas i localStorage, den nyaste kopian vinner vid start. Telefonen ombeds behålla datan.
- Schemaversion och migreringar på ett ställe, körs vid start och vid import.
- Ögonblicksbild varje dag (7 sparas) plus en före import och återställning. Ny rad i Settings: Restore.
- Säker import: kontrollerar hela backupen och visar vad den innehåller innan något ersätts.
- Fellogg i telefonen (100 senaste felen) som följer med backupen. Kontroll vid start lagar trasiga datum och dagar.
- Service workern startar från cachen direkt och hämtar ny version i bakgrunden, sedan visas "New version ready".
- Färgerna är exakt som i v3.11 (Viggos beslut 11 dec, de nya färgerna backades).
- Typografi i fyra vikter och en skala, fyra radier. Textstorleken följer iPhonens inställning (Dynamic Type, upp till 130 %).
- Tomma lägen med en mening om vad man gör, engångstips om håll in och svep, samma veckodagsrad på alla sidor.
- VoiceOver läser kurvan, ringen och vinsttrappan. Reducerad rörelse gäller alla animationer. Språket är engelska för skärmläsaren.
- Dagbytet 04:00 följer väggklockan även de nätter sommartiden ändras (förr 05:00 i mars och 03:00 i oktober).
- Koden ligger i moduler i `src/` och byggs till en fil. Enhetstester, röktester och GitHub Actions.
- Förberett för en iOS-app: Pro-flagga, widgetdata och test att appen inte anropar andra domäner.

## v3.11
- Elva buggar från granskningen: snabb omritning, bilderna i IndexedDB, varning när sparning misslyckas, offlinestart, sparar när appen göms, dagsmålet per dag, backup som fil, engelska överallt.
