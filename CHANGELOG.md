# Ändringar

Versionen står i appen (Settings, längst ner) och i `APP_V` i `src/js/01-core.js`. `npm run build` sätter samma version i `sw.js`.

## Releaseflöde
1. Ändra i `src/` (aldrig direkt i `index.html`, den byggs).
2. Höj `APP_V` och skriv vad som ändrats här.
3. `npm run release` bygger och kör kontroll, enhetstester och röktester. Allt ska vara grönt.
4. Commit `vX: …` och push. GitHub Actions kör samma tester igen.

## v3.16
- Gym: muskelgrupperna visar posen inzoomad på muskeln man valt (`POSE_ZOOM`): bröst, rygg, armar och axlar, mage eller lår. Figuren växer in i zoomen i samma morph som förut och tillbaka igen. Resten av kroppen tonas bort upptill och nedtill med en mask på `.gpw`, och samma mask följer med i morphen (`poseMorph`).
- Linjerna i posen tunnas med en mask (`poseThin`) så att de inte blir tjocka av zoomen.
- Statistiken (dagar i veckan, dagar sedan sist) ligger på en rad under posen i stället för bredvid, eftersom den inzoomade figuren fyller bredden.

## v3.15.6
- To-do: raderna sätter sig ihop ännu mjukare när något bockas av, tas bort eller rensas. Glidet är längre (560–900 ms i stället för 380–680) och blocken startar 40 ms efter varandra uppifrån och ner, så listan sätter sig som en mjuk våg.
- Gym: den genomskinliga fyllningen syns inte längre direkt när figuren kommer in. Den kommer in osynlig och suddig och tonar in till skarp medan konturen ritas (`gFillIn`). En suddig kopia av bara fyllningen ligger bakom figuren med ett fast CSS-filter och tonas fram och bort; bara opacitet animeras (inga filter-animationer).

## v3.15.5
- Gym: figurens fyllning är mycket mer genomskinlig (`--figf` 3 % vit i stället för 8,5 %). Gäller allt som delar fyllningen: figuren, posefigurerna, vågen, kronan och stängerna på gymstarten (marklyft och pull-ups) och deras kopior i morpharna.

## v3.15.4
- Allt glider, inget hoppar: när to-do-listan ändras glider även allt under den (Clear-knappen, Tomorrow, Your journey, kostnadskortet) på plats. Förut hoppade det på en bildruta: 310 px vid rensning av 3, 132 px för Tomorrow, 82 px vid borttagning, 64 px när Clear-knappen kom/försvann. `flipRender()` gäller nu alla block i `#app` och animerar CSS-egenskapen `translate` (krockar inte med blockens egna `transform`). Längre sträcka = lite längre tid (380–680 ms).
- Lugn rensning: raderna bockas en i taget, lyfts sedan ut (`ghost()`, fast lager) och glider åt höger medan allt under glider upp på deras plats samtidigt. Ingen tom lucka. Samma sak vid borttagning (svep vänster) och när Tomorrow stängs.
- Efter rensning syns bara Ångra-bubblan (inget kvittokort och ingen konfetti).
- Haptik på iPhone: `vib()` använder Capacitors Haptics i iOS-appen (urvalsklick, lätt/mellan stöt, lyckat-signal), annars `navigator.vibrate` som förut. Nytt beroende `@capacitor/haptics`, kräver `npm install` + `npm run ios` på Macen.
- "Clear N done" rullar siffran mjukt.
- Ett rörelsespråk: 31 olika easing-kurvor blev 5 utanför gymmet: ut `.23,1,.32,1`, fjäder `.32,.72,0,1`, mjuk in-ut `.65,0,.35,1`, lämnar `.4,0,1,1` och en studs (Edge-ringen). Gymmets morphar är orörda (sömlöst finjusterade, spegelvända par).
- Habits: "Start with one"-förslagen tonas bort och resten glider. Kvittokortet tonas bort när man trycker på det.
- Redan visade block gör inte sin intoning igen när listan ritas om.

## v3.15.3
- Habits: vågen är tydligare (större) och lite långsammare.
- Hjältebilden på Din edge har ingen vit tonad kant.
- Gym-introt ritar konturen genom samma tunn-mask som linjerna (inga gamla tjocka linjer).
- Hover i gym fyller från formens mitt och ut på 0,7 s och drar ihop sig mot mitten när den släpps (clip-path circle på `.zf`).
- Gym: kronans hover är samma guld som konturen.
- Morphen till Deadlift: stångändarna sitter kant i kant mot skivorna på båda sidor och mittstången ligger hel mellan kragarna hela vägen (krymper inte, inget glapp).
- Morphen till Pull-ups: inga delar ligger omlott i startläget (fästet slutar vid blocket, stången går från block till block), så inga linjer syns genom de genomskinliga formerna.
- Ekonomin: Private/Business-texten byter bara mellan grå och svart när pillret glider (ingen konstig färg på vägen).
- Gym: muskelgrupperna går att trycka på igen. Hover-klippet tog även träffytan; nu tar en osynlig oklippt kopia (`.zh`) trycket. Nytt test.
- Sidbyten: fjädern går ända in (släpps vid 0,02 px i stället för 0,4 px), så sista bilden hoppar inte.
- Loadern: flygande Edge skalas efter bokstavsstorleken (landade 10 % för stort) och toppens Edge tonas inte in igen efteråt (blinkade och hoppade upp 10 px).
- Muskelgruppernas morph: posen har sin grå fyllning med sig, toningen drivs i JS (WAAPI-toning på SVG-gruppen ritades suddigt), konturen är borta före bytet och kopian får figurens `--fw`.
- Marklyft/Pull-ups: den skuggade stången tonar in ovanpå den stillastående morfen de sista 10 % (och ut de första 10 % baklänges) i stället för ett hårt byte.

## v3.15.2
- Premiumkänsla: grå ytor (`--s2`: knappar, kort, flikar, chips, rutor, to-do-raderna) är lite genomskinliga och får färg av sidans moln.
- Gym: allt svart i figuren och ikonerna (våg, stänger, krona, posefigurerna) är grått och genomskinligt (`--figf`). Figurens vita linjer är tunnare (krymps med en mask, oberoende av skärmens upplösning), konturer 1,5 px. Kronan har tjockare linje. Golvet går inte bakom vågen.
- Kopior av figuren i övergångarna får egna id:n (`figUniq`), annars försvinner maskade linjer när originalet döljs.
- Gröna ringen på Edge har ett tydligare grönt sken.
- Habits: lika litet utrymme mellan habits uppåt/neråt som mellan dagarna i sidled (5 px). Kraftigare, längre och mjukare våg när man trycker.
- Playbook: starkare och något ljusare gul bakgrund.
- Skivstången: skivorna sitter tätt utan mellanrum, en bredare krage tätt innanför första skivan, kragen och stången är en form i ikonen (ingen linje emellan). Stången syns bara där skivorna inte täcker (ingen stång genom de genomskinliga skivorna).
- Runda 3: grå ytor är vit ton med 8,5 % täckning (`--s2`), så bakgrunden syns tydligt igenom (to-do-raderna hade egen hårdkodad färg). Gymfiguren mindre genomskinlig (80 %), ännu tunnare vita linjer. Vågens kontur syns inte bakom fötterna (mask med figurens siluett). Golvlinjen går ut till skärmens kanter. Blått vid hover/val i gym är 42 % genomskinligt.
- Ekonomin: Private/Business har ett pill som mjukt sträcks ut mot den andra knappen och tonar över till den nya färgen (Edge-kortet och kassaflödesvyn).
- Habits: vågen startar direkt i grannraderna och är lite snabbare.
- Runda 4: alla hover/val i gym har samma ljusblå halvgenomskinliga färg (`--ghov`, även kronan och ikonerna) med en superkort in- och uttoning (0,14 s). Gymfigurens fyllning är lika genomskinlig som to-do-raderna (`--figf` = `--s2`). Habits-vågen visas bara när man checkar av, inte när man tar bort.
- Runda 5: grå ytor (to-do, väljare, knappar, kort i gym) är frostat glas: ljus ton, suddig bakgrund bakom (backdrop-filter 18 px) och tunn ljuskant. Hover/val i gym är intensivt blått, halvgenomskinligt med en frostad glans uppifrån (gradient `#ghg`). Vita linjer ändrar aldrig färg vid hover.
- Runda 6: hover/val i gym använder Gym-pillrets gradient (blått #2563EB till turkos #22D3EE, 82 %) och tonas in och ut på 0,4 s. Ikonerna får kopior av sina former bakom linjerna (`figHov`), eftersom en gradient inte kan tonas men opaciteten kan.

## v3.15.1
- Gym: stången i Pull-ups och Marklyft står kvar hel och full hela vägen när man går tillbaka till Gym (inget byte med tonad korsning som gjorde den genomskinlig).
- Gym-startsidan: stängerna i Pull-ups och Marklyft fortsätter rakt ut ur bild till höger (ritas förbi figurens ruta och klipps av skärmkanten, ingen sidoscroll). Golvlinjen är oförändrad.

## v3.15
- Bakgrund med mjuka färgmoln i sidans tema (Playbook sand, My Edge grön, Gym blå). Ytor på sidorna har ingen egen fyllning och smälter in. Toppen hålls svart för statusfältet. Ren CSS, inga bilder.
- Gym: inget glapp i pillret. Muskeln på figuren släpps direkt när man går ut, så den inte tonar ut blå efteråt. Mindre jank: bokstavsmorphen och förslagsrök utan blur, pillrets glöd utan box-shadow-animation, bakgrundslager och pillerradens oskärpa av medan en vy är öppen.
- Gym: pull-up-stången och marklyftsstången lämnar toppen direkt på vägen tillbaka, sedan blir lampan pillret, så de krockar inte.
- Personal bests: pelarna står längre ner (mer centrerat) och glider upp underifrån när man går in, 1:an först.
- Habits: rutorna tonas successivt ju äldre de är (svagast under namnet). Ingen grön rad när dagen är klar. Dagens rutor andas inte längre. Tryck på en ruta ger en våg uppåt och nedåt i samma kolumn. Ingen färgbakgrund på Habits.
- Habits-diagrammet: håll i diagrammet, dra till den linje du vill ha och släpp, så får den fokus (linjen förhandsvisas medan du håller). Ingen separat väljare.

## v3.14.2
- iOS-appen: Capacitor 9 (SPM) med Xcode-projektet i `ios/`. `npm run ios` bygger, kopierar appen till `www/` och synkar till Xcode. Bara iPhone, stående, mörkt läge, svart startskärm.
- I iOS-appen hoppar guiden över skärmen om att lägga Edge på hemskärmen.
- Bygget och testerna klarar sökvägar med mellanslag ("Mina appar").

## v3.14.1
- Muskelgrupperna har inte längre någon progress-sektion (marklyft och pull-ups behåller svep uppåt-arket).
- Inget går att röra i sidled: lampans ljus klipps vid skärmkanten och alla scrollytor har overflow-x hidden och tar bara vertikala svep.

## v3.14
- Pull-ups (hette One arm pull-up): en tecknad hand på var sida om stången. Dra en hand för greppbredd, båda händerna speglar varandra. Tryck byter mellan överhand och underhand, håll in vilar handen (enarmad). Bredd, grepp och händer sparas med passet.
- Händerna: knubbiga tecknade nävar i en hudton utan glans, kontur en aning mörkare än huden. Underhand har handflatan bakom stången, fingrarna framför och tummen tätt under stången. Inaktiv hand ritas i ett lager och tonas ned till 16 % som en grupp (ingen streckad kontur, blinkar inte när andra handen byter grepp).
- Marklyft utan övningar: sidindikatorns lilla plus döljs, så att det bara finns ett plus.
- Guiden: ett rött kryss till vänster i panelen avslutar hela guiden när man vill, efter en bekräftelse (Skip hoppar fortfarande över ett steg). Den kan startas igen under Walkthrough i Settings.
- Gym, muskelgrupper: korten är osynliga på svart och lyses upp av lampans ljus, alla kort lika mycket. De tänds med lampan och släcks direkt med den när man går tillbaka.
- Gym, lampan: linjen sitter närmare titeln och ljuskäglan är smalare.
- Gym, lampan: linjen och titeln sitter på exakt samma ställe på alla sidor (muskelgrupper, marklyft, pull-up). Pillret glider först centrerat till rätt bredd och smalnar sen av och åker upp samtidigt.
- Gym, korten: ingen småtext (sets, Last, Today 2 of 3). Seten har ingen ruta, bara siffran över den blå linjen som lyser uppåt när setet är klart.
- Gym, seten: ett tryck loggar setet och öppnar linjalen direkt, så reps kan ändras utan ett andra tryck. Siffrorna hoppar inte längre till när man trycker. Linjen sitter 6 px under siffran överallt.
- Gym, ny övning: bara namnet. Vikten är tom och alla övningar har 3 set, båda ändras via de tre prickarna.
- iPhone: toppen av appen blir inte längre suddig och mörk. iOS 26 lägger en suddig toning över hemskärmsappar när statusfältet är black-translucent eller inget fast element täcker toppen. Statusfältet är nu vanligt (inte black-translucent) och en osynlig fast remsa överst gör att iOS fyller det med appens svarta färg (guld i personbästa). Kräver att appen läggs till på hemskärmen på nytt.

## v3.13.2
- Gym, lampan: ljuset växer inte längre nedåt när lampan tänds. Det står still och flimrar bara till på plats.

## v3.13
- Habits: ofyllda dagar är bara en kontur i habitens egen färg, ingen fyllning och inget orange (Never miss twice-färgerna togs bort, comeback-dagen andas kvar). De äldsta dagarna tonas mycket mindre så att färgerna syns.
- Gym: ett loggat set markerar dagen som träningsdag (pricken och Gym-habiten).
- Gym, övningar: stängda övningar är kort med senaste passet (eller dagens set) och en minikurva. Öppna övningar har en kurva över vikten (reps för kroppsviktsövningar) som man kan dra över för att se varje pass. Marklyft har kurvan under seten.
- Gym, tomma muskelgrupper: fyra förslag som läggs till med ett tryck. Posen krymper när det finns övningar så att listan syns.
- Gym, muskelgrupperna (stil C, Viggos val 15 dec): svart botten med blått ljus uppifrån, blåtonade kort och blå Add-knapp.
- Gym, lampan: Gyms blå pillret morphar till en tunn linje mitt i toppen och Gym-titeln till sidans titel (muskelgrupper, marklyft, pull-up). Linjen lyser nedåt med samma avtagande ljus som flikarna i Your journey. Figuren står framför ljuset (svart siluett, inget ljus inuti). Ljuset dimmas bort direkt vid tillbaka.
- Gym, morphen i detalj: pillret töjs in mot mitten, blir tunt och blått, drar ihop sig till lampan som tänds med ett flimmer. Gym-titeln byter bokstav för bokstav till sidans namn. Bakåt spelar allt baklänges. Ljuskäglans kanter lutar 30° från lodlinjen.
- Gym, förslagen: centrerade, svävar och glimmar, försvinner upp i rök när man trycker på något annat.
- Gym: ↑-pilen borttagen, siffrorna i seten i vanlig bredd, tre större prickar utan ring uppe till höger i kortet.
- Gym, personbästa: guldbakgrund med vit text och grekiska pelare som går ut nedanför skärmen (etta i mitten och högst), max 7 PR, diskret plus längst ner, formuläret som ark. Plus under lägger till ett PR och en ny pedestal reser sig. Dra en pedestal till en annan för att byta plats.
- Gym: Add exercise med blå hantel och plus, klara set i mjukare blått.
- Gym, övningarna som rullgardin: liten pil efter namnet som vrids, kortet rullar ut och ihop. Tre prickar uppifrån och ned. Långa titlar morphar lika snabbt som korta, och bokstäverna har exakt samma gradient som titeln. Ljuset är skarpt igen men kanterna lutar nedåt på sidorna.
- Gym, statistik bredvid figuren: snitt pass i veckan för muskelgruppen (senaste 4 veckorna, en decimal) och dagar sedan senaste passet.
- Gym, ett-tryck-loggning: seten syns direkt på varje övning, ett tryck på ett tomt set loggar samma reps som förra gången, håll in (eller tryck på ett loggat set) för linjalen.
- Gym, startsidan: ingen text under veckodagarna, dagens cirkel har vit kontur i stället för streck under datumet.
- Gym, progress syns inte direkt: i muskelgrupperna ligger kurvorna under skärmkanten (svep uppåt), i marklyft och pull-up öppnar ett kraftigt svep uppåt ett ark med kurvan.
- Gym, ny övning: bara namn, vikt och set (threshold och weight step borta ur formuläret).
- Gym, marklyft och pull-up: treprickknappen står still uppe till höger som bakåtpilen och fungerar, bläddringsprickarna sitter ovanför övningens namn, målen över pull-up-stången är borta.
- Engelska i gym: The ladder, of, body weight, PB deleted, Weight step kg, 32.5 och 37.5 med punkt.
- Gym, runda 8: tre prickar vågrätt igen. Lampans linje lyser stilla, bara ljuset flimrar till, och ljuskäglan har raka kanter som lutar ca 15° nedåt. Sidtitlarna är lika stora som Gym-titeln (krymps bara om de inte får plats). Add exercise utan ruta. Personbästa zoomar in efter antal pelare, ett enda PR får en tom pelare med plus bredvid, kapitälen är vita utan guldglugg och plusknappen är ett vitt plus med krona uppe till höger.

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
